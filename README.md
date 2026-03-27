# Machine Learning Models Comparison Dashboard

An interactive web application built with a Flask backend and an HTML/CSS/JS frontend to dynamically compare the performance of various Machine Learning models (Logistic Regression, KNN, Decision Tree, Random Forest, SVM) on the Iris dataset.

This project was built during an internship and features premium glassmorphism aesthetics and highly customizable data visualizations using Chart.js.

## Features
- **Dynamic Model Selection**: Choose which algorithms to train and compare on-the-fly.
- **Adjust Dataset Difficulty**: Use the slider to add varying levels of Gaussian noise to the dataset.
- **Metric Customizability**: Compare models across Accuracy, F1 Score, Precision, and Recall.
- **Interactive Visualizations**: View your results via Bar Graphs, Line Graphs, Pie Charts, or Radar Charts natively.

## Prerequisites
Ensure you have Python installed on your local machine.

## How to Run the App

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Dineshkarthik-p4/ModelsComparision.git
   cd ModelsComparision
   ```

2. **Install the required Python dependencies:**
   The project primarily relies on `Flask` and `scikit-learn`. Install them using:
   ```bash
   pip install Flask scikit-learn numpy pandas
   ```

3. **Run the Flask server:**
   Start the backend application by running the following in your terminal:
   ```bash
   python app.py
   ```

4. **Launch the Dashboard:**
   Once the server is running, simply open your web browser and navigate to:
   **[http://localhost:5000](http://localhost:5000)**

## Architecture & Tech Stack
- **Backend Analytics Engine:** Python, Flask, scikit-learn, numpy
- **Frontend Dashboard:** HTML5, CSS3, Vanilla JavaScript, Chart.js
