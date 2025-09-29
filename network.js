class Level {
  constructor(inputCount, outputCount) {
    this.inputs = new Array(inputCount);
    this.outputs = new Array(outputCount);
    this.weights = Array.from({ length: inputCount }, () =>
      new Array(outputCount)
    );
    this.biases = new Array(outputCount);

    Level.#randomize(this);
  }

  static #randomize(level) {
    for (let i = 0; i < level.inputs.length; i++) {
      for (let j = 0; j < level.outputs.length; j++) {
        level.weights[i][j] = Math.random() * 2 - 1; // [-1,1]
      }
    }
    for (let j = 0; j < level.outputs.length; j++) {
      level.biases[j] = Math.random() * 2 - 1; // [-1,1]
    }
  }

  static feedForward(givenInputs, level) {
    // Copy inputs
    for (let i = 0; i < level.inputs.length; i++) {
      level.inputs[i] = givenInputs[i] ?? 0;
    }

    for (let j = 0; j < level.outputs.length; j++) {
      let sum = 0;
      for (let i = 0; i < level.inputs.length; i++) {
        sum += level.inputs[i] * level.weights[i][j];
      }
      // Simple step activation
      level.outputs[j] = sum > level.biases[j];
    }

    return level.outputs;
  }
}

class NeuralNetwork {
  constructor(neuronCounts) {
    // neuronCounts e.g. [sensorCount, hiddenCount, outputCount]
    this.levels = [];
    for (let i = 0; i < neuronCounts.length - 1; i++) {
      this.levels.push(new Level(neuronCounts[i], neuronCounts[i + 1]));
    }
  }

  static feedForward(givenInputs, network) {
    let outputs = Level.feedForward(givenInputs, network.levels[0]);
    for (let i = 1; i < network.levels.length; i++) {
      outputs = Level.feedForward(outputs, network.levels[i]);
    }
    return outputs;
  }

  static mutate(network, amount = 0.1) {
    for (const level of network.levels) {
      for (let i = 0; i < level.biases.length; i++) {
        level.biases[i] = lerp(level.biases[i], Math.random() * 2 - 1, amount);
      }
      for (let i = 0; i < level.weights.length; i++) {
        for (let j = 0; j < level.weights[i].length; j++) {
          level.weights[i][j] = lerp(level.weights[i][j], Math.random() * 2 - 1, amount);
        }
      }
    }
  }
}
