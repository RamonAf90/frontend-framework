# dot-js Frontend Framework

dot-js is a minimal, educational frontend framework built with pure JavaScript and ES Modules.
The goal of this project is to demonstrate how a modern single-page application (SPA) framework works internally, without using any external frontend libraries, bundlers, or build tools.

This repository contains both:
- the framework implementation
- a working example application that uses all provided features

---

## Team Members

- Nea Lotta Maria Johansson   
- Eetu Valtteri Toivanen  
- Rahman Amani Fard

---

## Running the Example Application

Because ES Modules cannot be loaded via file://, the project must be served over HTTP.

### Requirements
- Node.js (v18+ recommended)

### Steps

From the root of the repository, run:
```
npx serve
```
The first time you run this command, you may see a prompt asking to install serve.
Confirm and continue. Nothing is installed globally.

Then open your browser and navigate to:

http://localhost:3000/example/

The Todo example application should render and be fully interactive.

❗ Important:
The example is a Single Page Application.
You must open /example/ first.
Direct navigation to /active or /completed without loading the app first may result in 404 when using static servers like serve.

## Framework Documentation

Detailed framework documentation is located inside the framework directory.

The documentation covers:

- Architecture and design principles
- Getting Started guide
- DOM rendering and virtual nodes
- Event handling and delegation
- State management
- Routing
- HTTP requests and shared data
- Best practices and usage examples

All documentation files are written in Markdown and live alongside the framework source code.

