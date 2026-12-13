import Phaser from "phaser";

import dishesUrl from "../assets/restaurant/dishes/IndonesianFood.png";
import cookingOilUrl from "../assets/restaurant/ingredients/cooking_oil.png";
import eggUrl from "../assets/restaurant/ingredients/egg.png";
import saltUrl from "../assets/restaurant/ingredients/salt.png";
import {
  COOKING_TIMES,
  HEAT_LEVELS,
  evaluateExperiment,
} from "./experiment/experimentLogic.js";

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
  controlButton: 0x9a6335,
  selectedButton: 0xd28b3c,
  tray: 0x4b3024,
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
    this.cookingChoiceButtons = new Map();
    this.heat = 2;
    this.cookingTime = 2;
    this.resultOverlay = null;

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

    this.createQuantityButton(x + 12, y + 14, "−", () => {
      this.changeIngredientAmount(ingredient.id, -1);
    });

    this.createQuantityButton(x + 68, y + 14, "+", () => {
      this.changeIngredientAmount(ingredient.id, 1);
    });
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
        : this.add.image(x, y, ingredient.texture, ingredient.frame);

    icon.setScale(1.25);
  }

  createQuantityButton(x, y, label, onClick) {
    const button = this.add
      .rectangle(x, y, 24, 25, COLORS.controlButton)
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
      button.setFillStyle(COLORS.controlButton);
    });

    button.on("pointerdown", onClick);
  }

  createExperimentTray() {
    this.add
      .rectangle(700, 270, 400, 330, COLORS.tray)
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
      .text(525, 150, "", {
        fontFamily: "Arial",
        fontSize: "16px",
        color: "#fff4d6",
        lineSpacing: 4,
      })
      .setOrigin(0, 0);

    this.createCookingControls();

    this.limitText = this.add
      .text(700, 397, "", {
        fontFamily: "Arial",
        fontSize: "14px",
        color: "#e5c49e",
        align: "center",
      })
      .setOrigin(0.5);

    this.messageText = this.add
      .text(700, 422, "", {
        fontFamily: "Arial",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#ffcc80",
        align: "center",
      })
      .setOrigin(0.5);
  }

  createCookingControls() {
    this.createChoiceRow("heat", "HEAT", HEAT_LEVELS, 322);
    this.createChoiceRow("time", "TIME", COOKING_TIMES, 360);
  }

  createChoiceRow(group, label, options, y) {
    this.add
      .text(530, y, label, {
        fontFamily: "Arial",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#ffe0a3",
      })
      .setOrigin(0, 0.5);

    options.forEach((option, index) => {
      const x = 635 + index * 82;
      const button = this.add
        .rectangle(x, y, 72, 28, COLORS.controlButton)
        .setStrokeStyle(2, COLORS.cardBorder)
        .setInteractive({ useHandCursor: true });

      this.add
        .text(x, y, option.label, {
          fontFamily: "Arial",
          fontSize: "13px",
          fontStyle: "bold",
          color: "#ffffff",
        })
        .setOrigin(0.5);

      this.cookingChoiceButtons.set(
        `${group}:${option.value}`,
        button,
      );

      button.on("pointerdown", () => {
        this.setCookingChoice(group, option.value);
      });
    });

    this.updateChoiceRow(group);
  }

  setCookingChoice(group, value) {
    if (group === "heat") {
      this.heat = value;
    } else {
      this.cookingTime = value;
    }

    this.messageText.setText("");
    this.updateChoiceRow(group);
  }

  updateChoiceRow(group) {
    const options = group === "heat" ? HEAT_LEVELS : COOKING_TIMES;
    const currentValue = group === "heat" ? this.heat : this.cookingTime;

    options.forEach((option) => {
      const button = this.cookingChoiceButtons.get(
        `${group}:${option.value}`,
      );
      const isSelected = option.value === currentValue;

      button
        ?.setFillStyle(
          isSelected ? COLORS.selectedButton : COLORS.controlButton,
        )
        .setStrokeStyle(
          isSelected ? 3 : 2,
          isSelected ? 0xffd180 : COLORS.cardBorder,
        );
    });
  }

  createNavigation() {
    this.createBackButton();
    this.createCookButton();
    this.createClearButton();
  }

  createBackButton() {
    const button = this.createActionButton(
      120,
      495,
      180,
      "BACK TO STALL",
      COLORS.optionalCard,
      COLORS.cardBorder,
    );

    button.on("pointerdown", () => {
      this.scene.wake("StallScene");
      this.scene.stop();
    });
  }

  createCookButton() {
    const button = this.createActionButton(
      475,
      485,
      170,
      "COOK EXPERIMENT",
      0x3f7d4f,
      0x244d30,
    );

    button.on("pointerdown", () => {
      this.cookExperiment();
    });
  }

  createClearButton() {
    const button = this.createActionButton(
      700,
      485,
      170,
      "CLEAR TRAY",
      0x9b3f32,
      0x5d2019,
    );

    button.on("pointerdown", () => {
      this.resetExperimentTray();
    });
  }

  createActionButton(x, y, width, label, fillColor, borderColor) {
    const button = this.add
      .rectangle(x, y, width, 48, fillColor)
      .setStrokeStyle(4, borderColor)
      .setInteractive({ useHandCursor: true });

    this.add
      .text(x, y, label, {
        fontFamily: "Arial",
        fontSize: "16px",
        fontStyle: "bold",
        color: "#ffffff",
      })
      .setOrigin(0.5);

    button.on("pointerover", () => {
      button.setAlpha(0.82);
    });

    button.on("pointerout", () => {
      button.setAlpha(1);
    });

    return button;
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
        this.selectedIngredients.set(ingredientId, nextAmount);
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
      this.messageText.setText("The experiment tray is full.");
      return;
    }

    if (currentAmount >= MAX_UNITS_PER_INGREDIENT) {
      this.messageText.setText(
        "Maximum 3 portions of one ingredient.",
      );
      return;
    }

    this.selectedIngredients.set(ingredientId, currentAmount + 1);
    this.messageText.setText("");
    this.updateExperimentTray();
  }

  resetExperimentTray() {
    this.selectedIngredients = new Map(REQUIRED_INGREDIENTS);
    this.heat = 2;
    this.cookingTime = 2;
    this.messageText.setText("");
    this.updateChoiceRow("heat");
    this.updateChoiceRow("time");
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
      const displayValue = ingredient.required ? "BASE" : `${amount}`;

      this.ingredientCountTexts
        .get(ingredient.id)
        ?.setText(displayValue);
    });
  }

  updateTrayList() {
    const selectedRows = INGREDIENTS.filter((ingredient) =>
      this.selectedIngredients.has(ingredient.id),
    ).map((ingredient) => {
      const amount = this.selectedIngredients.get(ingredient.id);
      return ingredient.required
        ? `${ingredient.name} × ${amount} (required)`
        : `${ingredient.name} × ${amount}`;
    });

    this.trayText.setText(selectedRows.join("\n"));
  }

  updateLimitText() {
    const { uniqueCount, totalUnits } =
      this.getOptionalSelectionStats();

    this.limitText.setText(
      `${uniqueCount}/${MAX_OPTIONAL_INGREDIENTS} ingredients  •  ` +
        `${totalUnits}/${MAX_OPTIONAL_UNITS} portions`,
    );
  }

  cookExperiment() {
    const result = evaluateExperiment(
      this.selectedIngredients,
      this.heat,
      this.cookingTime,
    );

    this.showResult(result);
  }

  showResult(result) {
    this.resultOverlay?.destroy();

    const blocker = this.add
      .rectangle(0, 0, 960, 540, 0x000000, 0.72)
      .setOrigin(0)
      .setInteractive();

    const panel = this.add
      .rectangle(480, 270, 560, 400, 0x3d281f)
      .setStrokeStyle(6, 0xd28b3c);

    const dish = this.add
      .image(480, 145, "indonesianFood", 7)
      .setScale(3);

    const title = this.add
      .text(480, 205, result.name, {
        fontFamily: "Arial",
        fontSize: "27px",
        fontStyle: "bold",
        color: "#ffe0a3",
        align: "center",
      })
      .setOrigin(0.5);

    const score = this.add
      .text(480, 245, `${result.quality}  •  ${result.score}/100`, {
        fontFamily: "Arial",
        fontSize: "21px",
        fontStyle: "bold",
        color: "#ffffff",
      })
      .setOrigin(0.5);

    const cookingResult = this.add
      .text(
        480,
        278,
        `Cooking result: ${this.formatResultLabel(
          result.cookingResult,
        )}`,
        {
          fontFamily: "Arial",
          fontSize: "16px",
          color: "#e5c49e",
        },
      )
      .setOrigin(0.5);

    const feedback = this.add
      .text(480, 330, result.feedback, {
        fontFamily: "Arial",
        fontSize: "17px",
        color: "#fff4d6",
        align: "center",
        wordWrap: { width: 470 },
      })
      .setOrigin(0.5);

    const tryAgainButton = this.add
      .rectangle(480, 420, 180, 46, 0x3f7d4f)
      .setStrokeStyle(4, 0x244d30)
      .setInteractive({ useHandCursor: true });

    const tryAgainLabel = this.add
      .text(480, 420, "TRY AGAIN", {
        fontFamily: "Arial",
        fontSize: "17px",
        fontStyle: "bold",
        color: "#ffffff",
      })
      .setOrigin(0.5);

    this.resultOverlay = this.add.container(0, 0, [
      blocker,
      panel,
      dish,
      title,
      score,
      cookingResult,
      feedback,
      tryAgainButton,
      tryAgainLabel,
    ]);
    this.resultOverlay.setDepth(50);

    tryAgainButton.on("pointerdown", () => {
      this.resultOverlay.destroy();
      this.resultOverlay = null;
    });
  }

  formatResultLabel(value) {
    return value
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  }
}
