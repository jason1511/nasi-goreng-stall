import Phaser from "phaser";

const INGREDIENTS = [
  { id: "rice", name: "Rice", color: 0xf4e7c5 },
  { id: "egg", name: "Egg", color: 0xffd85a },
  { id: "garlic", name: "Garlic", color: 0xe8d8b5 },
  { id: "shallot", name: "Shallot", color: 0xb96b78 },
  { id: "chilli", name: "Chilli", color: 0xd94b3d },
  { id: "sweetSoy", name: "Sweet Soy", color: 0x4b2517 },
  { id: "salt", name: "Salt", color: 0xffffff },
  { id: "oil", name: "Cooking Oil", color: 0xe7b84b },
];

const MAX_UNIQUE_INGREDIENTS = 5;
const MAX_TOTAL_UNITS = 8;

export default class ExperimentScene extends Phaser.Scene {
  constructor() {
    super("ExperimentScene");
  }

  create() {
    this.selectedIngredients = new Map();
    this.ingredientCountTexts = new Map();

    this.cameras.main.setBackgroundColor("#2b1710");

    this.createTitle();
    this.createIngredientPanel();
    this.createExperimentTray();
    this.createNavigation();
    this.updateExperimentTray();
  }

  createTitle() {
    this.add
      .text(480, 42, "Nasi Goreng Experiment", {
        fontFamily: "Arial",
        fontSize: "30px",
        fontStyle: "bold",
        color: "#fff4d6",
        stroke: "#3a1e14",
        strokeThickness: 6,
      })
      .setOrigin(0.5);
  }

  createIngredientPanel() {
    this.add
      .text(230, 95, "INGREDIENTS", {
        fontFamily: "Arial",
        fontSize: "22px",
        fontStyle: "bold",
        color: "#ffe0a3",
      })
      .setOrigin(0.5);

    INGREDIENTS.forEach((ingredient, index) => {
      const column = index % 2;
      const row = Math.floor(index / 2);

      const x = 130 + column * 200;
      const y = 145 + row * 75;

      const card = this.add
        .rectangle(x, y, 175, 56, 0x6b4423)
        .setStrokeStyle(3, 0x3a1e14)
        .setInteractive({ useHandCursor: true });

      this.add
        .rectangle(x - 62, y, 27, 27, ingredient.color)
        .setStrokeStyle(2, 0x3a1e14);

      this.add
        .text(x - 42, y, ingredient.name, {
          fontFamily: "Arial",
          fontSize: "16px",
          fontStyle: "bold",
          color: "#ffffff",
        })
        .setOrigin(0, 0.5);

      const countText = this.add
        .text(x + 70, y, "0", {
          fontFamily: "Arial",
          fontSize: "17px",
          fontStyle: "bold",
          color: "#ffe082",
        })
        .setOrigin(1, 0.5);

      this.ingredientCountTexts.set(ingredient.id, countText);

      card.on("pointerover", () => {
        card.setFillStyle(0x8b5a32);
      });

      card.on("pointerout", () => {
        card.setFillStyle(0x6b4423);
      });

      card.on("pointerdown", () => {
        this.addIngredient(ingredient.id);
      });
    });
  }

  createExperimentTray() {
    this.add
      .rectangle(700, 270, 400, 330, 0x4b3024)
      .setStrokeStyle(5, 0xb97843);

    this.add
      .text(700, 125, "EXPERIMENT TRAY", {
        fontFamily: "Arial",
        fontSize: "22px",
        fontStyle: "bold",
        color: "#ffe0a3",
      })
      .setOrigin(0.5);

    this.trayText = this.add
      .text(535, 165, "", {
        fontFamily: "Arial",
        fontSize: "19px",
        color: "#fff4d6",
        lineSpacing: 11,
      })
      .setOrigin(0, 0);

    this.limitText = this.add
      .text(700, 385, "", {
        fontFamily: "Arial",
        fontSize: "16px",
        color: "#e5c49e",
        align: "center",
      })
      .setOrigin(0.5);

    this.messageText = this.add
      .text(700, 420, "", {
        fontFamily: "Arial",
        fontSize: "16px",
        fontStyle: "bold",
        color: "#ffcc80",
        align: "center",
      })
      .setOrigin(0.5);
  }

  createNavigation() {
    const backButton = this.add
      .rectangle(120, 495, 180, 50, 0x6b4423)
      .setStrokeStyle(4, 0x3a1e14)
      .setInteractive({ useHandCursor: true });

    this.add
      .text(120, 495, "BACK TO STALL", {
        fontFamily: "Arial",
        fontSize: "17px",
        fontStyle: "bold",
        color: "#ffffff",
      })
      .setOrigin(0.5);

    backButton.on("pointerdown", () => {
      this.scene.start("StallScene");
    });

    const clearButton = this.add
      .rectangle(700, 485, 170, 48, 0x9b3f32)
      .setStrokeStyle(4, 0x5d2019)
      .setInteractive({ useHandCursor: true });

    this.add
      .text(700, 485, "CLEAR TRAY", {
        fontFamily: "Arial",
        fontSize: "18px",
        fontStyle: "bold",
        color: "#ffffff",
      })
      .setOrigin(0.5);

    clearButton.on("pointerdown", () => {
      this.selectedIngredients.clear();
      this.messageText.setText("");
      this.updateExperimentTray();
    });
  }

  addIngredient(ingredientId) {
    const currentAmount =
      this.selectedIngredients.get(ingredientId) ?? 0;

    const totalUnits = [...this.selectedIngredients.values()].reduce(
      (total, amount) => total + amount,
      0,
    );

    const isNewIngredient = currentAmount === 0;

    if (
      isNewIngredient &&
      this.selectedIngredients.size >= MAX_UNIQUE_INGREDIENTS
    ) {
      this.messageText.setText("Maximum 5 different ingredients.");
      return;
    }

    if (totalUnits >= MAX_TOTAL_UNITS) {
      this.messageText.setText("The tray is full.");
      return;
    }

    this.selectedIngredients.set(ingredientId, currentAmount + 1);
    this.messageText.setText("");
    this.updateExperimentTray();
  }

  updateExperimentTray() {
    INGREDIENTS.forEach((ingredient) => {
      const amount =
        this.selectedIngredients.get(ingredient.id) ?? 0;

      this.ingredientCountTexts
        .get(ingredient.id)
        ?.setText(`${amount}`);
    });

    const selectedRows = INGREDIENTS
      .filter((ingredient) =>
        this.selectedIngredients.has(ingredient.id),
      )
      .map((ingredient) => {
        const amount = this.selectedIngredients.get(ingredient.id);
        return `${ingredient.name}  × ${amount}`;
      });

    this.trayText.setText(
      selectedRows.length > 0
        ? selectedRows.join("\n")
        : "Select ingredients from the left.",
    );

    const totalUnits = [...this.selectedIngredients.values()].reduce(
      (total, amount) => total + amount,
      0,
    );

    this.limitText.setText(
      `${this.selectedIngredients.size}/${MAX_UNIQUE_INGREDIENTS} ingredients\n` +
        `${totalUnits}/${MAX_TOTAL_UNITS} total portions`,
    );
  }
}