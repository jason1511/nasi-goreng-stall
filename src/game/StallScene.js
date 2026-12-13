import Phaser from "phaser";
import chefSheetUrl from "../assets/restaurant/Spritesheets/ChefSheet.png";
import tileSheetUrl from "../assets/restaurant/Spritesheets/Tiles.png";
import chefToolsUrl from "../assets/restaurant/Spritesheets/ChefTools.png";
import vegetablesUrl from "../assets/restaurant/Spritesheets/Vegetables.png";

export default class StallScene extends Phaser.Scene {
  constructor() {
    super("StallScene");
  }

  preload() {
    this.load.spritesheet("chef", chefSheetUrl, {
      frameWidth: 48,
      frameHeight: 56,
    });
    this.load.spritesheet("tiles", tileSheetUrl, {
  frameWidth: 32,
  frameHeight: 32,
});
this.load.spritesheet("chefTools", chefToolsUrl, {
  frameWidth: 32,
  frameHeight: 32,
});
this.load.spritesheet("vegetables", vegetablesUrl, {
  frameWidth: 32,
  frameHeight: 32,
});
  }
create() {
  this.createEnvironment();
  this.createTitle();
  this.createChef();
  this.createCounter();
  this.createCookingStation();
  this.createIngredients();
  this.createCookingControls();
  this.createCustomerSystem();
  this.createExperimentButton();
}
createEnvironment() {
  this.add
    .tileSprite(480, 225, 960, 330, "tiles", 9)
    .setTileScale(3);

  this.add
    .tileSprite(480, 435, 960, 210, "tiles", 16)
    .setTileScale(3);
}

createTitle() {
  this.add
    .text(480, 40, "Nasi Goreng Stall", {
      fontFamily: "Arial",
      fontSize: "32px",
      fontStyle: "bold",
      color: "#fff4d6",
      stroke: "#3a1e14",
      strokeThickness: 6,
    })
    .setOrigin(0.5)
    .setDepth(10);
}

createChef() {
  const chef = this.add
    .sprite(480, 385, "chef", 0)
    .setOrigin(0.5, 1)
    .setScale(3)
    .setDepth(3);

  this.tweens.add({
    targets: chef,
    y: chef.y - 1,
    duration: 700,
    ease: "Sine.inOut",
    yoyo: true,
    repeat: -1,
  });
}

createCounter() {
  this.add
    .rectangle(480, 404, 500, 110, 0x5b331f)
    .setStrokeStyle(8, 0x2b1710)
    .setDepth(5);

  for (let x = 288; x <= 672; x += 96) {
    this.add
      .image(x, 344, "tiles", 0)
      .setScale(3)
      .setDepth(6);
  }
}
createCookingStation() {

  // Temporary compact stove
this.add
  .rectangle(500, 328, 112, 24, 0x292929)
  .setStrokeStyle(4, 0x111111)
  .setDepth(7);

// Small burner glow
const burner = this.add
  .rectangle(500, 315, 55, 8, 0xff7b00)
  .setDepth(8);

this.tweens.add({
  targets: burner,
  alpha: {
    from: 0.55,
    to: 1,
  },
  scaleX: {
    from: 0.85,
    to: 1.05,
  },
  duration: 140,
  yoyo: true,
  repeat: -1,
});

// Frame 4 is the frying pan
const pan = this.add
  .image(500, 299, "chefTools", 4)
  .setScale(3)
  .setDepth(10);

this.tweens.add({
  targets: pan,
  x: {
    from: 496,
    to: 504,
  },
  y: {
    from: 298,
    to: 301,
  },
  angle: {
    from: -2,
    to: 2,
  },
  duration: 180,
  ease: "Sine.inOut",
  yoyo: true,
  repeat: -1,
});
// Small pixel-style steam puffs
const steamPositions = [
  { x: 480, delay: 0 },
  { x: 500, delay: 350 },
  { x: 520, delay: 700 },
];

steamPositions.forEach(({ x, delay }) => {
  const steam = this.add
    .rectangle(x, 275, 9, 9, 0xfff4dc, 0)
    .setDepth(11);

  this.tweens.add({
    targets: steam,
    y: {
      from: 280,
      to: 235,
    },
    x: {
      from: x - 3,
      to: x + 5,
    },
    alpha: {
      from: 0,
      to: 0.65,
    },
    scale: {
      from: 0.7,
      to: 1.4,
    },
    duration: 900,
    delay,
    ease: "Sine.out",
    repeat: -1,
    onRepeat: () => {
      steam.setPosition(x, 280);
      steam.setAlpha(0);
      steam.setScale(0.7);
    },
  });
});
}
createIngredients() {
  const ingredients = [
    { x: 315, frame: 1 },
    { x: 375, frame: 3 },
    { x: 435, frame: 5 },
  ];

  ingredients.forEach(({ x, frame }) => {
    this.add
      .ellipse(x, 321, 50, 15, 0xd8c4a0)
      .setStrokeStyle(3, 0x6b4423)
      .setDepth(7);

    this.add
      .image(x, 303, "vegetables", frame)
      .setScale(2)
      .setDepth(8);
  });
}
createCookingControls() {
  this.isCooking = false;
  this.cookedServings = 0;

  this.servingsText = this.add
    .text(810, 385, "Servings: 0", {
      fontFamily: "Arial",
      fontSize: "20px",
      fontStyle: "bold",
      color: "#fff4d6",
      stroke: "#3a1e14",
      strokeThickness: 4,
    })
    .setOrigin(0.5)
    .setDepth(20);

  this.progressBackground = this.add
    .rectangle(810, 425, 180, 20, 0x2b1710)
    .setStrokeStyle(3, 0xffd27d)
    .setDepth(20);

  this.progressFill = this.add
    .rectangle(722, 425, 0, 14, 0xf5a623)
    .setOrigin(0, 0.5)
    .setDepth(21);

  this.cookButton = this.add
    .rectangle(810, 475, 180, 55, 0xc94f32)
    .setStrokeStyle(4, 0x6b2418)
    .setInteractive({ useHandCursor: true })
    .setDepth(20);

  this.cookButtonText = this.add
    .text(810, 475, "COOK", {
      fontFamily: "Arial",
      fontSize: "24px",
      fontStyle: "bold",
      color: "#ffffff",
    })
    .setOrigin(0.5)
    .setDepth(21);

  this.cookButton.on("pointerover", () => {
    if (!this.isCooking) {
      this.cookButton.setFillStyle(0xe36845);
    }
  });

  this.cookButton.on("pointerout", () => {
    if (!this.isCooking) {
      this.cookButton.setFillStyle(0xc94f32);
    }
  });

  this.cookButton.on("pointerdown", () => {
    this.startCooking();
  });
}

startCooking() {
  if (this.isCooking) {
    return;
  }

  this.isCooking = true;
  this.cookButton.disableInteractive();
  this.cookButton.setFillStyle(0x777777);
  this.cookButtonText.setText("COOKING...");

  this.progressFill.width = 0;

  this.tweens.add({
    targets: this.progressFill,
    width: 176,
    duration: 5000,
    ease: "Linear",

    onComplete: () => {
      this.cookedServings += 1;
      this.tryServeCustomer();

      this.progressFill.width = 0;
      this.isCooking = false;

      this.cookButton.setFillStyle(0xc94f32);
      this.cookButton.setInteractive({ useHandCursor: true });
      this.cookButtonText.setText("COOK");
    },
  });
}
createCustomerSystem() {
  this.money = 0;
  this.customerWaiting = false;

  this.moneyText = this.add
    .text(120, 50, "Rp 0", {
      fontFamily: "Arial",
      fontSize: "22px",
      fontStyle: "bold",
      color: "#ffe082",
      stroke: "#3a1e14",
      strokeThickness: 4,
    })
    .setOrigin(0.5)
    .setDepth(20);

  this.orderPanel = this.add
    .rectangle(810, 170, 220, 105, 0xfff4d6)
    .setStrokeStyle(5, 0x6b4423)
    .setDepth(20)
    .setVisible(false);

  this.orderText = this.add
    .text(810, 170, "", {
      fontFamily: "Arial",
      fontSize: "19px",
      fontStyle: "bold",
      color: "#4b3024",
      align: "center",
    })
    .setOrigin(0.5)
    .setDepth(21)
    .setVisible(false);

  this.time.delayedCall(1500, () => {
    this.spawnCustomer();
  });
}

spawnCustomer() {
  if (this.customerWaiting) {
    return;
  }

  this.customerWaiting = true;

  this.orderPanel.setVisible(true);
  this.orderText
    .setText("CUSTOMER ORDER\n1 × Nasi Goreng")
    .setVisible(true);

  // Immediately serve them if food is already prepared.
  this.tryServeCustomer();
}

tryServeCustomer() {
  if (!this.customerWaiting || this.cookedServings < 1) {
    this.servingsText.setText(`Servings: ${this.cookedServings}`);
    return;
  }

  this.cookedServings -= 1;
  this.money += 15000;
  this.customerWaiting = false;

  this.servingsText.setText(`Servings: ${this.cookedServings}`);
  this.moneyText.setText(`Rp ${this.money.toLocaleString("id-ID")}`);

  this.orderText.setText("ORDER SERVED!\n+ Rp 15.000");

  this.time.delayedCall(1000, () => {
    this.orderPanel.setVisible(false);
    this.orderText.setVisible(false);

    // Longer gaps give players time to stock a serving before the next order.
    this.time.delayedCall(Phaser.Math.Between(2000, 6000), () => {
      this.spawnCustomer();
    });
  });
}
createExperimentButton() {
  const button = this.add
    .rectangle(120, 475, 190, 55, 0x3f7d5a)
    .setStrokeStyle(4, 0x20452f)
    .setInteractive({ useHandCursor: true })
    .setDepth(20);

  this.add
    .text(120, 475, "EXPERIMENT", {
      fontFamily: "Arial",
      fontSize: "20px",
      fontStyle: "bold",
      color: "#ffffff",
    })
    .setOrigin(0.5)
    .setDepth(21);

  button.on("pointerover", () => {
    button.setFillStyle(0x55a273);
  });

  button.on("pointerout", () => {
    button.setFillStyle(0x3f7d5a);
  });

  button.on("pointerdown", () => {
    this.scene.launch("ExperimentScene");
    this.scene.sleep();
  });
}
}
