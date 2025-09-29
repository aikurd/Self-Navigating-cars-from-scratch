# Self-Navigating Cars: AI Simulation with Genetic Algorithm & Neural Networks

An interactive browser-based simulation of self-driving cars powered by neural networks and genetic algorithms. Watch AI cars learn to navigate traffic and roads through evolutionary learning—all implemented from scratch in pure JavaScript with no external libraries.

## 🚗 Features

- **Neural Network Brain**: Each car has a simple feedforward neural network that processes sensor data to make steering decisions
- **Genetic Algorithm**: Cars evolve over generations, with the best performers passing their "genes" (neural network weights) to the next generation
- **Sensor System**: Cars use ray-casting sensors to detect obstacles and road boundaries
- **Real-time Evolution**: Watch the AI improve in real-time as generations evolve
- **Interactive Controls**: Adjust mutation rates, population size, sensor configuration, and more
- **Save/Load System**: Preserve the best-performing neural networks for future sessions

## 🧠 How It Works

### Neural Networks
- **Input Layer**: Receives normalized sensor readings (distance to obstacles)
- **Hidden Layer**: 6 neurons process the sensor data
- **Output Layer**: 2 neurons control left/right steering (cars always move forward)
- **Activation**: Simple step function with bias-based thresholds

### Genetic Algorithm
1. **Population**: Start with 200 randomly-initialized cars
2. **Selection**: The car that travels furthest becomes the "best"
3. **Reproduction**: Next generation copies the best car's brain
4. **Mutation**: All offspring get random mutations to their neural network weights
5. **Evolution**: Over time, cars learn to avoid obstacles and navigate better

### Sensors
- Cars use 5-12 configurable ray-casting sensors
- Sensors detect road boundaries and other traffic cars
- Field of view and range are adjustable
- Sensor data is fed directly into the neural network

## 🎮 Controls & Interface

- **Mutation Rate**: Control how much neural networks change between generations
- **Population Size**: Set the number of cars per generation (10-400)
- **Sensor Count**: Adjust the number of sensor rays (3-12)
- **Ray Length**: Set sensor detection range (60-400 pixels)
- **Field of View**: Control sensor spread angle (30-180 degrees)
- **Auto-save**: Automatically save the best-performing brain
- **Save/Load**: Manually save and restore the best neural networks
- **Regenerate**: Create new generations from saved brains or start fresh

## 🚀 Getting Started

### Run Locally
1. Clone or download this repository
2. Open `index.html` in a modern web browser (Chrome, Firefox, Safari, Edge)
3. Watch the cars learn to drive!

No installation, build process, or server required—it's pure client-side JavaScript.

### Deploy to GitHub Pages

#### Option A: Upload Files
1. Create a new repository on GitHub (empty, no initial files)
2. Upload all files from this project to the repository
3. Go to Settings → Pages → Source: "Deploy from a branch"
4. Select Branch: `main`, Folder: `/ (root)`
5. Your site will be available at `https://yourusername.github.io/your-repo-name/`

#### Option B: Command Line
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/yourusername/your-repo-name.git
git push -u origin main
```
Then enable GitHub Pages in repository Settings.

## 🔬 The Science Behind It

### Genetic Algorithms
This simulation demonstrates evolutionary computation principles:
- **Variation**: Mutations introduce genetic diversity
- **Selection**: Better-performing individuals are more likely to reproduce
- **Inheritance**: Successful traits are passed to offspring
- **Evolution**: Over time, the population adapts to the environment

### Neural Networks
The cars use a simple but effective neural architecture:
- **Feedforward**: Information flows from sensors through hidden layers to outputs
- **Weight-based Learning**: The genetic algorithm optimizes connection weights
- **Emergent Behavior**: Complex driving behaviors emerge from simple network rules

## 🛠 Technical Implementation

- **Pure JavaScript**: No frameworks, libraries, or dependencies
- **HTML5 Canvas**: Real-time 2D graphics rendering
- **Object-Oriented Design**: Clean, modular code structure
- **Browser Storage**: Uses localStorage for saving neural networks
- **Responsive Design**: Adapts to different screen sizes

### File Structure
```
├── index.html          # Main application entry point
├── styles.css          # Styling and layout
├── src/
│   ├── main.js         # Main simulation loop and UI controls
│   ├── car.js          # Car physics, movement, and neural network integration
│   ├── network.js      # Neural network and genetic algorithm implementation
│   ├── sensor.js       # Ray-casting sensor system
│   ├── controls.js     # Input handling (keyboard controls for demo)
│   ├── road.js         # Road generation and rendering
│   ├── traffic.js      # Traffic cars and obstacle generation
│   └── utils.js        # Mathematical utilities and helper functions
```

## 🎯 Educational Value

This project demonstrates:
- **Machine Learning Fundamentals**: Neural networks, training, and optimization
- **Evolutionary Computation**: Genetic algorithms and population-based search
- **Game Development**: Physics simulation, collision detection, graphics rendering
- **JavaScript Programming**: Modern ES6+, canvas API, browser APIs
- **Algorithm Visualization**: See AI learning in real-time

## 🔧 Customization

The simulation is highly configurable:
- Adjust neural network architecture in `car.js`
- Modify genetic algorithm parameters in `main.js`
- Tune car physics in the `Car` class
- Add new sensor types in `sensor.js`
- Create different road layouts in `road.js`

## 📈 Performance Tips

- Reduce population size for better performance on slower devices
- Lower mutation rates lead to more stable learning
- Increase sensor count for better obstacle detection
- Adjust ray length based on your road complexity

## 🤝 Contributing

This is an educational project built from scratch to demonstrate AI concepts. Feel free to:
- Experiment with different neural network architectures
- Try alternative genetic algorithm strategies
- Add new features like different car types or road scenarios
- Improve the visualization and user interface

## 📝 License

This project is open source and available under the MIT License. Use it for learning, teaching, or building your own AI experiments!

---

**Built with ❤️ and pure JavaScript—no libraries, just learning!**