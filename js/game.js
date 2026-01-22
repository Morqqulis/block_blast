/**
 * Block Blast Game
 * Enhanced version with difficulty levels, themes, and bonuses
 */

class BlockBlastGame {
  constructor() {
    // Difficulty settings
    this.difficulties = {
      easy: {
        boardSize: 6,
        shapes: "simple",
        bonusChance: 0.15,
        scoreMultiplier: 0.8,
      },
      medium: {
        boardSize: 8,
        shapes: "mixed",
        bonusChance: 0.1,
        scoreMultiplier: 1.0,
      },
      hard: {
        boardSize: 10,
        shapes: "complex",
        bonusChance: 0.08,
        scoreMultiplier: 1.5,
      },
    };

    this.currentDifficulty = "easy";
    this.boardSize = 6;
    this.board = [];
    this.score = 0;
    this.bestScore = parseInt(localStorage.getItem("blockBlastBest")) || 0;
    this.soundEnabled = true;
    this.currentBlocks = [];
    this.draggedBlock = null;
    this.dragOffset = { x: 0, y: 0 };
    this.currentTheme = localStorage.getItem("blockBlastTheme") || "dark";

    // Bonuses
    this.bonuses = {
      bomb: 0,
      rainbow: 0,
      lightning: 0,
    };
    this.activeBonus = null;
    this.totalBonusesEarned = 0;
    this.shownBonusTutorials =
      JSON.parse(localStorage.getItem("bonusTutorials")) || {};

    this.colors = [
      "color-1",
      "color-2",
      "color-3",
      "color-4",
      "color-5",
      "color-6",
    ];

    // Block shapes categorized by complexity
    this.simpleShapes = [
      [[1]],
      [[1, 1]],
      [[1], [1]],
      [
        [1, 1],
        [1, 1],
      ],
      [[1, 1, 1]],
      [[1], [1], [1]],
    ];

    this.mixedShapes = [
      [[1]],
      [[1, 1]],
      [[1], [1]],
      [[1, 1, 1]],
      [[1], [1], [1]],
      [[1, 1, 1, 1]],
      [[1], [1], [1], [1]],
      [
        [1, 0],
        [1, 0],
        [1, 1],
      ],
      [
        [1, 1, 1],
        [1, 0, 0],
      ],
      [
        [1, 1],
        [0, 1],
        [0, 1],
      ],
      [
        [0, 0, 1],
        [1, 1, 1],
      ],
      [
        [1, 1],
        [1, 1],
      ],
      [
        [1, 1, 1],
        [0, 1, 0],
      ],
      [
        [1, 0],
        [1, 1],
        [1, 0],
      ],
      [
        [1, 0],
        [1, 1],
      ],
      [
        [0, 1],
        [1, 1],
      ],
      [
        [1, 1],
        [1, 0],
      ],
      [
        [1, 1],
        [0, 1],
      ],
    ];

    this.complexShapes = [
      [[1, 1, 1, 1]],
      [[1], [1], [1], [1]],
      [
        [1, 0],
        [1, 0],
        [1, 1],
      ],
      [
        [1, 1, 1],
        [1, 0, 0],
      ],
      [
        [1, 1],
        [0, 1],
        [0, 1],
      ],
      [
        [0, 0, 1],
        [1, 1, 1],
      ],
      [
        [1, 1, 1],
        [1, 1, 1],
        [1, 1, 1],
      ],
      [
        [1, 1, 1],
        [0, 1, 0],
      ],
      [
        [1, 0],
        [1, 1],
        [1, 0],
      ],
      [
        [0, 1, 0],
        [1, 1, 1],
      ],
      [
        [0, 1],
        [1, 1],
        [0, 1],
      ],
      [
        [1, 1, 0],
        [0, 1, 1],
      ],
      [
        [0, 1],
        [1, 1],
        [1, 0],
      ],
      [[1, 1, 1, 1, 1]],
      [[1], [1], [1], [1], [1]],
      [
        [1, 1, 1],
        [1, 0, 1],
      ],
      [
        [1, 0, 1],
        [1, 1, 1],
      ],
      [
        [1, 1],
        [1, 1],
        [1, 1],
      ],
    ];

    this.init();
  }

  init() {
    this.applyTheme(this.currentTheme);
    this.setDifficulty(this.currentDifficulty);
    this.setupEventListeners();
    this.updateScoreDisplay();
    this.updateBonusDisplay();
  }

  setDifficulty(difficulty) {
    this.currentDifficulty = difficulty;
    const settings = this.difficulties[difficulty];
    this.boardSize = settings.boardSize;

    // Update UI
    document.querySelectorAll(".diff-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.difficulty === difficulty);
    });

    this.createBoard();
    this.generateNewBlocks();
  }

  getShapesForDifficulty() {
    const settings = this.difficulties[this.currentDifficulty];
    switch (settings.shapes) {
      case "simple":
        return this.simpleShapes;
      case "complex":
        return this.complexShapes;
      default:
        return this.mixedShapes;
    }
  }

  applyTheme(theme) {
    this.currentTheme = theme;
    document.querySelector(".game-container").dataset.theme = theme;
    localStorage.setItem("blockBlastTheme", theme);

    // Update UI
    document.querySelectorAll(".theme-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.theme === theme);
    });
  }

  createBoard() {
    const gameBoard = document.getElementById("game-board");
    gameBoard.innerHTML = "";
    gameBoard.className = `game-board size-${this.boardSize}`;
    this.board = [];

    for (let row = 0; row < this.boardSize; row++) {
      this.board[row] = [];
      for (let col = 0; col < this.boardSize; col++) {
        const cell = document.createElement("div");
        cell.className = "cell";
        cell.dataset.row = row;
        cell.dataset.col = col;
        gameBoard.appendChild(cell);
        this.board[row][col] = { filled: false, color: null, bonus: null };
      }
    }
  }

  generateNewBlocks() {
    const container = document.getElementById("blocks-container");
    container.innerHTML = "";
    this.currentBlocks = [];

    const shapes = this.getShapesForDifficulty();
    const bonusChance = this.difficulties[this.currentDifficulty].bonusChance;

    for (let i = 0; i < 3; i++) {
      const shapeIndex = Math.floor(Math.random() * shapes.length);
      const colorIndex = Math.floor(Math.random() * this.colors.length);
      const shape = shapes[shapeIndex];
      const color = this.colors[colorIndex];

      // Check for bonus block
      let bonusType = null;
      if (Math.random() < bonusChance) {
        const bonusTypes = ["bomb", "rainbow", "lightning"];
        bonusType = bonusTypes[Math.floor(Math.random() * bonusTypes.length)];
      }

      const block = {
        id: i,
        shape: shape,
        color: color,
        bonusType: bonusType,
        element: this.createBlockElement(shape, color, i, bonusType),
      };

      this.currentBlocks.push(block);
      container.appendChild(block.element);
    }

    // Check if any block can be placed
    if (!this.canAnyBlockBePlaced()) {
      setTimeout(() => this.gameOver(), 500);
    }
  }

  createBlockElement(shape, color, id, bonusType = null) {
    const blockPiece = document.createElement("div");
    blockPiece.className = "block-piece" + (bonusType ? " special-block" : "");
    blockPiece.dataset.blockId = id;

    const grid = document.createElement("div");
    grid.className = "block-grid";
    grid.style.gridTemplateColumns = `repeat(${shape[0].length}, 1fr)`;
    grid.style.gridTemplateRows = `repeat(${shape.length}, 1fr)`;

    for (let row = 0; row < shape.length; row++) {
      for (let col = 0; col < shape[row].length; col++) {
        const cell = document.createElement("div");
        if (shape[row][col]) {
          let cellClass = `block-cell filled ${color}`;
          if (bonusType) {
            cellClass = `block-cell filled bonus-${bonusType}`;
          }
          cell.className = cellClass;
        } else {
          cell.className = "block-cell empty";
        }
        grid.appendChild(cell);
      }
    }

    blockPiece.appendChild(grid);
    this.setupBlockDrag(blockPiece);
    return blockPiece;
  }

  setupBlockDrag(blockElement) {
    blockElement.addEventListener("mousedown", (e) =>
      this.startDrag(e, blockElement),
    );
    blockElement.addEventListener(
      "touchstart",
      (e) => this.startDrag(e, blockElement),
      { passive: false },
    );
  }

  startDrag(e, blockElement) {
    e.preventDefault();
    const blockId = parseInt(blockElement.dataset.blockId);
    this.draggedBlock = this.currentBlocks.find((b) => b.id === blockId);

    if (!this.draggedBlock) return;

    blockElement.classList.add("dragging");

    const rect = blockElement.getBoundingClientRect();
    const clientX = e.type.includes("touch") ? e.touches[0].clientX : e.clientX;
    const clientY = e.type.includes("touch") ? e.touches[0].clientY : e.clientY;

    this.dragOffset = {
      x: clientX - rect.left - rect.width / 2,
      y: clientY - rect.top - rect.height / 2,
    };

    this.dragClone = blockElement.cloneNode(true);
    this.dragClone.style.position = "fixed";
    this.dragClone.style.pointerEvents = "none";
    this.dragClone.style.zIndex = "1000";
    this.dragClone.style.transform = "scale(1.1)";
    document.body.appendChild(this.dragClone);

    this.updateDragPosition(clientX, clientY);

    if (e.type.includes("touch")) {
      document.addEventListener("touchmove", this.onDragMove, {
        passive: false,
      });
      document.addEventListener("touchend", this.onDragEnd);
    } else {
      document.addEventListener("mousemove", this.onDragMove);
      document.addEventListener("mouseup", this.onDragEnd);
    }
  }

  onDragMove = (e) => {
    e.preventDefault();
    const clientX = e.type.includes("touch") ? e.touches[0].clientX : e.clientX;
    const clientY = e.type.includes("touch") ? e.touches[0].clientY : e.clientY;

    this.updateDragPosition(clientX, clientY);
    this.highlightCells(clientX, clientY);
  };

  onDragEnd = (e) => {
    const clientX = e.type.includes("touch")
      ? e.changedTouches[0].clientX
      : e.clientX;
    const clientY = e.type.includes("touch")
      ? e.changedTouches[0].clientY
      : e.clientY;

    this.clearHighlights();

    if (this.dragClone) {
      this.dragClone.remove();
      this.dragClone = null;
    }

    if (this.draggedBlock) {
      this.draggedBlock.element.classList.remove("dragging");
      this.tryPlaceBlock(clientX, clientY);
      this.draggedBlock = null;
    }

    document.removeEventListener("mousemove", this.onDragMove);
    document.removeEventListener("mouseup", this.onDragEnd);
    document.removeEventListener("touchmove", this.onDragMove);
    document.removeEventListener("touchend", this.onDragEnd);
  };

  updateDragPosition(x, y) {
    if (this.dragClone) {
      this.dragClone.style.left = `${x - this.dragClone.offsetWidth / 2}px`;
      this.dragClone.style.top = `${y - this.dragClone.offsetHeight / 2 - 40}px`;
    }
  }

  highlightCells(clientX, clientY) {
    this.clearHighlights();

    const cell = this.getCellFromPosition(clientX, clientY - 40);
    if (!cell) return;

    const { row, col } = cell;
    const shape = this.draggedBlock.shape;
    const canPlace = this.canPlaceBlock(shape, row, col);

    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (shape[r][c]) {
          const targetRow = row + r;
          const targetCol = col + c;
          const targetCell = document.querySelector(
            `.cell[data-row="${targetRow}"][data-col="${targetCol}"]`,
          );
          if (targetCell) {
            targetCell.classList.add(
              canPlace ? "highlight" : "highlight-invalid",
            );
          }
        }
      }
    }
  }

  clearHighlights() {
    document
      .querySelectorAll(
        ".cell.highlight, .cell.highlight-invalid, .cell.bonus-target",
      )
      .forEach((cell) => {
        cell.classList.remove("highlight", "highlight-invalid", "bonus-target");
      });
  }

  getCellFromPosition(x, y) {
    const gameBoard = document.getElementById("game-board");
    const rect = gameBoard.getBoundingClientRect();

    if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) {
      return null;
    }

    const cellSize = rect.width / this.boardSize;
    const col = Math.floor((x - rect.left) / cellSize);
    const row = Math.floor((y - rect.top) / cellSize);

    if (row >= 0 && row < this.boardSize && col >= 0 && col < this.boardSize) {
      return { row, col };
    }
    return null;
  }

  canPlaceBlock(shape, startRow, startCol) {
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (shape[r][c]) {
          const targetRow = startRow + r;
          const targetCol = startCol + c;

          if (
            targetRow < 0 ||
            targetRow >= this.boardSize ||
            targetCol < 0 ||
            targetCol >= this.boardSize
          ) {
            return false;
          }

          if (this.board[targetRow][targetCol].filled) {
            return false;
          }
        }
      }
    }
    return true;
  }

  tryPlaceBlock(clientX, clientY) {
    const cell = this.getCellFromPosition(clientX, clientY - 40);
    if (!cell) return;

    const { row, col } = cell;
    const shape = this.draggedBlock.shape;

    if (this.canPlaceBlock(shape, row, col)) {
      this.placeBlock(
        shape,
        row,
        col,
        this.draggedBlock.color,
        this.draggedBlock.bonusType,
      );
      this.removeUsedBlock(this.draggedBlock.id);

      // Calculate score for placed cells
      let placedCells = 0;
      for (let r = 0; r < shape.length; r++) {
        for (let c = 0; c < shape[r].length; c++) {
          if (shape[r][c]) placedCells++;
        }
      }

      const multiplier =
        this.difficulties[this.currentDifficulty].scoreMultiplier;
      this.addScore(Math.floor(placedCells * multiplier));

      // Award bonus if block was special
      if (this.draggedBlock.bonusType) {
        this.awardBonus(this.draggedBlock.bonusType);
      }

      // Check for cleared lines
      setTimeout(() => {
        this.checkAndClearLines();

        // Generate new blocks if all used
        if (this.currentBlocks.length === 0) {
          this.generateNewBlocks();
        } else if (!this.canAnyBlockBePlaced()) {
          setTimeout(() => this.gameOver(), 500);
        }
      }, 100);
    }
  }

  placeBlock(shape, startRow, startCol, color, bonusType = null) {
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (shape[r][c]) {
          const targetRow = startRow + r;
          const targetCol = startCol + c;
          this.board[targetRow][targetCol] = {
            filled: true,
            color: color,
            bonus: bonusType,
          };

          const cell = document.querySelector(
            `.cell[data-row="${targetRow}"][data-col="${targetCol}"]`,
          );
          if (cell) {
            cell.classList.add("filled", color);
            if (bonusType) {
              cell.classList.add(`bonus-${bonusType}`);
            }
            cell.style.animation = "none";
            cell.offsetHeight;
            cell.style.animation = null;
          }
        }
      }
    }

    if (this.soundEnabled) {
      this.playSound("place");
    }
  }

  awardBonus(type) {
    this.bonuses[type]++;
    this.totalBonusesEarned++;
    this.updateBonusDisplay();
    this.showBonusEarned(type);

    // Show tutorial for first time bonus
    if (!this.shownBonusTutorials[type]) {
      this.showBonusTutorial(type);
      this.shownBonusTutorials[type] = true;
      localStorage.setItem(
        "bonusTutorials",
        JSON.stringify(this.shownBonusTutorials),
      );
    }
  }

  showBonusEarned(type) {
    const icons = { bomb: "💣", rainbow: "🌈", lightning: "⚡" };
    const popup = document.createElement("div");
    popup.className = "bonus-earned";
    popup.textContent = `+1 ${icons[type]}`;
    popup.style.left = "50%";
    popup.style.top = "35%";
    popup.style.transform = "translateX(-50%)";
    document.body.appendChild(popup);
    setTimeout(() => popup.remove(), 1500);
  }

  showBonusTutorial(type) {
    const tutorials = {
      bomb: {
        icon: "💣",
        title: "Бомба",
        description:
          'Нажмите на бонус "Бомба", затем выберите клетку на поле. Бомба уничтожит блок и все соседние блоки в радиусе 3x3!',
      },
      rainbow: {
        icon: "🌈",
        title: "Радуга",
        description:
          'Бонус "Радуга" позволяет разместить любой блок поверх уже занятых клеток! Активируйте бонус и перетащите блок.',
      },
      lightning: {
        icon: "⚡",
        title: "Молния",
        description:
          'Нажмите на бонус "Молния", затем выберите ряд или столбец. Молния мгновенно очистит всю линию!',
      },
    };

    const tutorial = tutorials[type];
    const content = document.getElementById("bonus-tutorial-content");
    content.innerHTML = `
            <span class="bonus-icon-large">${tutorial.icon}</span>
            <p><strong>${tutorial.title}</strong></p>
            <p>${tutorial.description}</p>
        `;

    document.getElementById("bonus-tutorial-modal").classList.add("active");
  }

  updateBonusDisplay() {
    Object.keys(this.bonuses).forEach((type) => {
      const item = document.getElementById(`bonus-${type}`);
      const count = item.querySelector(".bonus-count");
      count.textContent = this.bonuses[type];
      item.classList.toggle("available", this.bonuses[type] > 0);
    });
  }

  activateBonus(type) {
    if (this.bonuses[type] <= 0) return;

    if (this.activeBonus === type) {
      this.deactivateBonus();
      return;
    }

    this.deactivateBonus();
    this.activeBonus = type;

    document.getElementById(`bonus-${type}`).classList.add("active");

    // Add click handlers to board cells
    if (type === "bomb" || type === "lightning") {
      document.querySelectorAll(".cell").forEach((cell) => {
        cell.classList.add("bonus-target");
      });
    }
  }

  deactivateBonus() {
    if (this.activeBonus) {
      document
        .getElementById(`bonus-${this.activeBonus}`)
        .classList.remove("active");
      document.querySelectorAll(".cell.bonus-target").forEach((cell) => {
        cell.classList.remove("bonus-target");
      });
    }
    this.activeBonus = null;
  }

  useBonus(row, col) {
    if (!this.activeBonus) return;

    const type = this.activeBonus;
    this.bonuses[type]--;
    this.updateBonusDisplay();

    switch (type) {
      case "bomb":
        this.useBomb(row, col);
        break;
      case "lightning":
        this.useLightning(row, col);
        break;
    }

    this.deactivateBonus();

    // Check game state after bonus
    setTimeout(() => {
      if (!this.canAnyBlockBePlaced()) {
        this.gameOver();
      }
    }, 500);
  }

  useBomb(centerRow, centerCol) {
    const overlay = document.getElementById("bonus-overlay");
    overlay.classList.add("bomb-effect");
    setTimeout(() => overlay.classList.remove("bomb-effect"), 500);

    const cellsToClear = [];

    for (let r = centerRow - 1; r <= centerRow + 1; r++) {
      for (let c = centerCol - 1; c <= centerCol + 1; c++) {
        if (r >= 0 && r < this.boardSize && c >= 0 && c < this.boardSize) {
          if (this.board[r][c].filled) {
            cellsToClear.push({ row: r, col: c });
          }
        }
      }
    }

    this.clearCells(cellsToClear);
    this.addScore(cellsToClear.length * 5, true);

    if (this.soundEnabled) {
      this.playSound("clear");
    }
  }

  useLightning(row, col) {
    const overlay = document.getElementById("bonus-overlay");
    overlay.classList.add("lightning-effect");
    setTimeout(() => overlay.classList.remove("lightning-effect"), 300);

    const cellsToClear = [];

    // Clear row
    for (let c = 0; c < this.boardSize; c++) {
      if (this.board[row][c].filled) {
        cellsToClear.push({ row: row, col: c });
      }
    }

    // Clear column
    for (let r = 0; r < this.boardSize; r++) {
      if (
        this.board[r][col].filled &&
        !cellsToClear.some((cell) => cell.row === r && cell.col === col)
      ) {
        cellsToClear.push({ row: r, col: col });
      }
    }

    this.clearCells(cellsToClear);
    this.addScore(cellsToClear.length * 8, true);

    if (this.soundEnabled) {
      this.playSound("clear");
    }
  }

  clearCells(cellsToClear) {
    cellsToClear.forEach(({ row, col }) => {
      const cell = document.querySelector(
        `.cell[data-row="${row}"][data-col="${col}"]`,
      );
      if (cell) {
        cell.classList.add("clearing");
      }
    });

    setTimeout(() => {
      cellsToClear.forEach(({ row, col }) => {
        this.board[row][col] = { filled: false, color: null, bonus: null };
        const cell = document.querySelector(
          `.cell[data-row="${row}"][data-col="${col}"]`,
        );
        if (cell) {
          cell.className = "cell";
        }
      });
    }, 400);
  }

  removeUsedBlock(blockId) {
    const index = this.currentBlocks.findIndex((b) => b.id === blockId);
    if (index !== -1) {
      const block = this.currentBlocks[index];
      block.element.style.opacity = "0";
      block.element.style.transform = "scale(0)";
      setTimeout(() => {
        if (block.element.parentNode) {
          block.element.remove();
        }
      }, 200);
      this.currentBlocks.splice(index, 1);
    }
  }

  checkAndClearLines() {
    const rowsToClear = [];
    const colsToClear = [];

    // Check rows
    for (let row = 0; row < this.boardSize; row++) {
      if (this.board[row].every((cell) => cell.filled)) {
        rowsToClear.push(row);
      }
    }

    // Check columns
    for (let col = 0; col < this.boardSize; col++) {
      let fullCol = true;
      for (let row = 0; row < this.boardSize; row++) {
        if (!this.board[row][col].filled) {
          fullCol = false;
          break;
        }
      }
      if (fullCol) {
        colsToClear.push(col);
      }
    }

    const linesCleared = rowsToClear.length + colsToClear.length;

    if (linesCleared > 0) {
      const cellsToClear = new Set();

      rowsToClear.forEach((row) => {
        for (let col = 0; col < this.boardSize; col++) {
          cellsToClear.add(`${row}-${col}`);
        }
      });

      colsToClear.forEach((col) => {
        for (let row = 0; row < this.boardSize; row++) {
          cellsToClear.add(`${row}-${col}`);
        }
      });

      // Add clearing animation
      cellsToClear.forEach((key) => {
        const [row, col] = key.split("-").map(Number);
        const cell = document.querySelector(
          `.cell[data-row="${row}"][data-col="${col}"]`,
        );
        if (cell) {
          cell.classList.add("clearing");
        }
      });

      // Show combo text
      if (linesCleared > 1) {
        this.showComboText(linesCleared);
      }

      // Clear after animation
      setTimeout(() => {
        cellsToClear.forEach((key) => {
          const [row, col] = key.split("-").map(Number);
          this.board[row][col] = { filled: false, color: null, bonus: null };
          const cell = document.querySelector(
            `.cell[data-row="${row}"][data-col="${col}"]`,
          );
          if (cell) {
            cell.className = "cell";
          }
        });
      }, 400);

      // Calculate bonus score
      const multiplier =
        this.difficulties[this.currentDifficulty].scoreMultiplier;
      const baseScore = cellsToClear.size * 10;
      const comboMultiplier = linesCleared > 1 ? linesCleared : 1;
      this.addScore(Math.floor(baseScore * comboMultiplier * multiplier), true);

      if (this.soundEnabled) {
        this.playSound("clear");
      }
    }

    return linesCleared;
  }

  canAnyBlockBePlaced() {
    for (const block of this.currentBlocks) {
      for (let row = 0; row < this.boardSize; row++) {
        for (let col = 0; col < this.boardSize; col++) {
          if (this.canPlaceBlock(block.shape, row, col)) {
            return true;
          }
        }
      }
    }
    return false;
  }

  addScore(points, showPopup = false) {
    this.score += points;
    this.updateScoreDisplay();

    if (showPopup) {
      this.showScorePopup(points);
    }

    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      localStorage.setItem("blockBlastBest", this.bestScore);
      document.getElementById("best-score").textContent = this.bestScore;
    }
  }

  showScorePopup(points) {
    const popup = document.createElement("div");
    popup.className = "score-popup";
    popup.textContent = `+${points}`;
    popup.style.left = "50%";
    popup.style.top = "40%";
    popup.style.transform = "translateX(-50%)";
    document.body.appendChild(popup);

    setTimeout(() => popup.remove(), 1000);
  }

  showComboText(lines) {
    const texts = [
      "",
      "",
      "DOUBLE!",
      "TRIPLE!",
      "QUAD!",
      "PENTA!",
      "HEXA!",
      "MEGA!",
      "ULTRA!",
    ];
    const text = texts[lines] || `${lines}x COMBO!`;

    const combo = document.createElement("div");
    combo.className = "combo-text";
    combo.textContent = text;
    combo.style.left = "50%";
    combo.style.top = "30%";
    combo.style.transform = "translateX(-50%)";
    document.body.appendChild(combo);

    setTimeout(() => combo.remove(), 1200);
  }

  updateScoreDisplay() {
    document.getElementById("score").textContent = this.score;
    document.getElementById("best-score").textContent = this.bestScore;
  }

  gameOver() {
    document.getElementById("final-score").textContent = this.score;
    document.getElementById("modal-best-score").textContent = this.bestScore;
    document.getElementById("bonuses-earned").textContent =
      this.totalBonusesEarned;
    document.getElementById("game-over-modal").classList.add("active");

    if (this.soundEnabled) {
      this.playSound("gameOver");
    }
  }

  restart() {
    this.score = 0;
    this.totalBonusesEarned = 0;
    this.bonuses = { bomb: 0, rainbow: 0, lightning: 0 };
    this.activeBonus = null;

    document.getElementById("game-over-modal").classList.remove("active");
    this.createBoard();
    this.generateNewBlocks();
    this.updateScoreDisplay();
    this.updateBonusDisplay();
  }

  playSound(type) {
    if (!this.audioContext) {
      try {
        this.audioContext = new (
          window.AudioContext || window.webkitAudioContext
        )();
      } catch (e) {
        return;
      }
    }

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    switch (type) {
      case "place":
        oscillator.frequency.value = 400;
        gainNode.gain.value = 0.1;
        oscillator.start();
        oscillator.stop(this.audioContext.currentTime + 0.1);
        break;
      case "clear":
        oscillator.frequency.value = 600;
        gainNode.gain.value = 0.15;
        oscillator.start();
        oscillator.frequency.exponentialRampToValueAtTime(
          1000,
          this.audioContext.currentTime + 0.2,
        );
        oscillator.stop(this.audioContext.currentTime + 0.3);
        break;
      case "gameOver":
        oscillator.frequency.value = 300;
        gainNode.gain.value = 0.1;
        oscillator.start();
        oscillator.frequency.exponentialRampToValueAtTime(
          100,
          this.audioContext.currentTime + 0.5,
        );
        oscillator.stop(this.audioContext.currentTime + 0.5);
        break;
    }
  }

  toggleSound() {
    this.soundEnabled = !this.soundEnabled;
    const btn = document.getElementById("sound-btn");
    btn.querySelector(".btn-icon").textContent = this.soundEnabled
      ? "🔊"
      : "🔇";
  }

  setupEventListeners() {
    // Restart buttons
    document
      .getElementById("restart-btn")
      .addEventListener("click", () => this.restart());
    document
      .getElementById("play-again-btn")
      .addEventListener("click", () => this.restart());
    document
      .getElementById("sound-btn")
      .addEventListener("click", () => this.toggleSound());

    // Difficulty buttons
    document.querySelectorAll(".diff-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.score = 0;
        this.bonuses = { bomb: 0, rainbow: 0, lightning: 0 };
        this.totalBonusesEarned = 0;
        this.updateBonusDisplay();
        this.setDifficulty(btn.dataset.difficulty);
        this.updateScoreDisplay();
      });
    });

    // Theme buttons
    document.querySelectorAll(".theme-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.applyTheme(btn.dataset.theme);
      });
    });

    // Bonus buttons
    document.querySelectorAll(".bonus-item").forEach((item) => {
      item.addEventListener("click", () => {
        const type = item.dataset.bonus;
        if (type === "rainbow") {
          // Rainbow is used during drag, just activate/deactivate
          if (this.bonuses.rainbow > 0) {
            if (this.activeBonus === "rainbow") {
              this.deactivateBonus();
            } else {
              this.deactivateBonus();
              this.activeBonus = "rainbow";
              item.classList.add("active");
            }
          }
        } else {
          this.activateBonus(type);
        }
      });
    });

    // Board cell clicks for bonus usage
    document.getElementById("game-board").addEventListener("click", (e) => {
      if (this.activeBonus && this.activeBonus !== "rainbow") {
        const cell = e.target.closest(".cell");
        if (cell) {
          const row = parseInt(cell.dataset.row);
          const col = parseInt(cell.dataset.col);
          this.useBonus(row, col);
        }
      }
    });

    // Close tutorial modal
    document
      .getElementById("close-tutorial-btn")
      .addEventListener("click", () => {
        document
          .getElementById("bonus-tutorial-modal")
          .classList.remove("active");
      });

    // Prevent default touch behavior
    document.querySelector(".game-container").addEventListener(
      "touchmove",
      (e) => {
        if (this.draggedBlock) {
          e.preventDefault();
        }
      },
      { passive: false },
    );
  }
}

// Initialize game when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  new BlockBlastGame();
});
