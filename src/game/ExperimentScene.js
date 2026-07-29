import Phaser from "phaser";

import dishesUrl from "../assets/restaurant/dishes/IndonesianFood.png";
import cookingOilUrl from "../assets/restaurant/ingredients/cooking_oil.png";
import eggUrl from "../assets/restaurant/ingredients/egg.png";
import saltUrl from "../assets/restaurant/ingredients/salt.png";

const INGREDIENTS = [
  {
    id: "rice",
    name: "Rice",
    required: true,
    texture: "indonesianFood",
    frame: 3,
  },
  {
    id: "oil",
    name: "Cooking Oil",
    required: true,
    texture: "cookingOil",
  },
  {
    id: "egg",
    name: "Egg",
    required: false,
    texture: "egg",
  },
  {
    id: "garlic",
    name: "Garlic",
    required: false,
    color: 0xe8d8b5,
  },
  {
    id: "shallot",
    name: "Shallot",
    required: false,
    color: 0xb96b78,
  },
  {
    id: "chilli",
    name: "Chilli",
    required: false,
    color: 0xd94b3d,
  },
  {
    id: "sweetSoy",
    name: "Sweet Soy",
    required: false,
    color: 0x4b2517,
  },
  {
    id: "salt",
    name: "Salt",
    required: false,
    texture: "salt",
  },
];

const REQUIRED_INGREDIENTS = new Map([
  ["rice", 1],
  ["oil", 1],
]);

const MAX_OPTIONAL_INGREDIENTS = 5;
const MAX_OPTIONAL_UNITS = 8;
const MAX_UNITS_PER_INGREDIENT = 3;

const COLORS = {
  background: 0x2b1710,
  requiredCard: 0x3f6b4f,
  requiredBorder: 0x76b38a,
  optionalCard: 0x6b4423,
  optionalHover: 0x8b5a32,
  cardBorder: 0x3a1e14,
};

export default class ExperimentScene extends Phaser.Scene {
  constructor() {
    super("ExperimentScene");
  }

  preload() {
    this.load.spritesheet("indonesianFood", dishesUrl, {
      frameWidth: 32,
      frameHeight: 32,
    });

    this.load.image("cookingOil", cookingOilUrl);
    this.load.image("egg", eggUrl);
    this.load.image("salt", saltUrl);
  }

  create() {
    this.selectedIngredients = new Map(REQUIRED_INGREDIENTS);
    this.ingredientCountTexts = new Map();

    this.cameras.main.setBackgroundColor(COLORS.background);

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
      this.createIngredientCard(ingredient, index);
    });
  }

  createIngredientCard(ingredient, index) {
  const column = index % 2;
  const row = Math.floor(index / 2);

  const x = 130 + column * 200;
  const y = 145 + row * 75;

  const cardColor = ingredient.required
    ? COLORS.requiredCard
    : COLORS.optionalCard;

  const borderColor = ingredient.required
    ? COLORS.requiredBorder
    : COLORS.cardBorder;

  this.add
    .rectangle(x, y, 175, 56, cardColor)
    .setStrokeStyle(3, borderColor);

  this.createIngredientIcon(ingredient, x - 62, y);

  this.add
    .text(
      x - 42,
      ingredient.required ? y : y - 11,
      ingredient.name,
      {
        fontFamily: "Arial",
        fontSize: ingredient.required ? "16px" : "15px",
        fontStyle: "bold",
        color: "#ffffff",
      },
    )
    .setOrigin(0, 0.5);

  const countText = this.add
    .text(
      ingredient.required ? x + 70 : x + 40,
      ingredient.required ? y : y + 14,
      "",
      {
        fontFamily: "Arial",
        fontSize: "16px",
        fontStyle: "bold",
        color: "#ffe082",
      },
    )
    .setOrigin(0.5);

  this.ingredientCountTexts.set(ingredient.id, countText);

  if (ingredient.required) {
    return;
  }

  this.createQuantityButton(
    x + 12,
    y + 14,
    "−",
    () => {
      this.changeIngredientAmount(ingredient.id, -1);
    },
  );

  this.createQuantityButton(
    x + 68,
    y + 14,
    "+",
    () => {
      this.changeIngredientAmount(ingredient.id, 1);
    },
  );
}

  createIngredientIcon(ingredient, x, y) {
    if (!ingredient.texture) {
      this.add
        .rectangle(x, y, 27, 27, ingredient.color)
        .setStrokeStyle(2, COLORS.cardBorder);

      return;
    }

    const icon =
      ingredient.frame === undefined
        ? this.add.image(x, y, ingredient.texture)
        : this.add.image(
            x,
            y,
            ingredient.texture,
            ingredient.frame,
          );

    icon.setScale(1.25);
  }
  createQuantityButton(x, y, label, onClick) {
  const button = this.add
    .rectangle(x, y, 24, 25, 0x9a6335)
    .setStrokeStyle(2, COLORS.cardBorder)
    .setInteractive({ useHandCursor: true });

  this.add
    .text(x, y - 1, label, {
      fontFamily: "Arial",
      fontSize: "19px",
      fontStyle: "bold",
      color: "#ffffff",
    })
    .setOrigin(0.5);

  button.on("pointerover", () => {
    button.setFillStyle(COLORS.optionalHover);
  });

  button.on("pointerout", () => {
    button.setFillStyle(0x9a6335);
  });

  button.on("pointerdown", onClick);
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
    this.createBackButton();
    this.createClearButton();
  }

  createBackButton() {
    const button = this.add
      .rectangle(120, 495, 180, 50, COLORS.optionalCard)
      .setStrokeStyle(4, COLORS.cardBorder)
      .setInteractive({ useHandCursor: true });

    this.add
      .text(120, 495, "BACK TO STALL", {
        fontFamily: "Arial",
        fontSize: "17px",
        fontStyle: "bold",
        color: "#ffffff",
      })
      .setOrigin(0.5);

    button.on("pointerover", () => {
      button.setFillStyle(COLORS.optionalHover);
    });

    button.on("pointerout", () => {
      button.setFillStyle(COLORS.optionalCard);
    });

    button.on("pointerdown", () => {
      this.scene.start("StallScene");
    });
  }

  createClearButton() {
    const button = this.add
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

    button.on("pointerover", () => {
      button.setFillStyle(0xb94d3d);
    });

    button.on("pointerout", () => {
      button.setFillStyle(0x9b3f32);
    });

    button.on("pointerdown", () => {
      this.resetExperimentTray();
    });
  }

  changeIngredientAmount(ingredientId, change) {
  const ingredient = INGREDIENTS.find(
    (item) => item.id === ingredientId,
  );

  if (!ingredient || ingredient.required || change === 0) {
    return;
  }

  const currentAmount =
    this.selectedIngredients.get(ingredientId) ?? 0;

  if (change < 0) {
    if (currentAmount === 0) {
      return;
    }

    const nextAmount = currentAmount - 1;

    if (nextAmount === 0) {
      this.selectedIngredients.delete(ingredientId);
    } else {
      this.selectedIngredients.set(
        ingredientId,
        nextAmount,
      );
    }

    this.messageText.setText("");
    this.updateExperimentTray();
    return;
  }

  const { uniqueCount, totalUnits } =
    this.getOptionalSelectionStats();

  if (
    currentAmount === 0 &&
    uniqueCount >= MAX_OPTIONAL_INGREDIENTS
  ) {
    this.messageText.setText(
      "Maximum 5 experimental ingredients.",
    );
    return;
  }

  if (totalUnits >= MAX_OPTIONAL_UNITS) {
    this.messageText.setText(
      "The experiment tray is full.",
    );
    return;
  }

  if (currentAmount >= MAX_UNITS_PER_INGREDIENT) {
    this.messageText.setText(
      "Maximum 3 portions of one ingredient.",
    );
    return;
  }

  this.selectedIngredients.set(
    ingredientId,
    currentAmount + 1,
  );

  this.messageText.setText("");
  this.updateExperimentTray();
}

  resetExperimentTray() {
    this.selectedIngredients = new Map(REQUIRED_INGREDIENTS);
    this.messageText.setText("");
    this.updateExperimentTray();
  }

  getOptionalSelectionStats() {
    const optionalEntries = [
      ...this.selectedIngredients.entries(),
    ].filter(([id]) => !REQUIRED_INGREDIENTS.has(id));

    const totalUnits = optionalEntries.reduce(
      (total, [, amount]) => total + amount,
      0,
    );

    return {
      uniqueCount: optionalEntries.length,
      totalUnits,
    };
  }

  updateExperimentTray() {
    this.updateIngredientCounts();
    this.updateTrayList();
    this.updateLimitText();
  }

  updateIngredientCounts() {
    INGREDIENTS.forEach((ingredient) => {
      const amount =
        this.selectedIngredients.get(ingredient.id) ?? 0;

      const displayValue = ingredient.required
        ? "BASE"
        : `${amount}`;

      this.ingredientCountTexts
        .get(ingredient.id)
        ?.setText(displayValue);
    });
  }

  updateTrayList() {
    const selectedRows = INGREDIENTS
      .filter((ingredient) =>
        this.selectedIngredients.has(ingredient.id),
      )
      .map((ingredient) => {
        const amount =
          this.selectedIngredients.get(ingredient.id);

        const label = ingredient.required
          ? `${ingredient.name}  × ${amount}  (required)`
          : `${ingredient.name}  × ${amount}`;

        return label;
      });

    this.trayText.setText(selectedRows.join("\n"));
  }

  updateLimitText() {
    const { uniqueCount, totalUnits } =
      this.getOptionalSelectionStats();

    this.limitText.setText(
      `${uniqueCount}/${MAX_OPTIONAL_INGREDIENTS} experiment ingredients\n` +
        `${totalUnits}/${MAX_OPTIONAL_UNITS} optional portions`,
    );
  }
}