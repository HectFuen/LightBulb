# 💡 LightBulb!

**Capture. Organize. Create.**

![HTML5](https://img.shields.io/badge/HTML5-121212?style=for-the-badge&logo=html5&logoColor=39FF14)
![CSS3](https://img.shields.io/badge/CSS3-121212?style=for-the-badge&logo=css3&logoColor=39FF14)
![JavaScript](https://img.shields.io/badge/JavaScript-121212?style=for-the-badge&logo=javascript&logoColor=39FF14)
![Node.js](https://img.shields.io/badge/Node.js-121212?style=for-the-badge&logo=node.js&logoColor=39FF14)
![SQLite](https://img.shields.io/badge/SQLite-121212?style=for-the-badge&logo=sqlite&logoColor=39FF14)

## Overview

LightBulb! is a creative workspace designed to help users capture, organize, and develop ideas for video games, films, books, and other creative projects.

The application combines customizable digital sticky notes with a microservice architecture, allowing users to transform initial ideas into organized, editable documents.

## Features

- Create, edit, and delete digital sticky notes.
- Undo accidental note deletions.
- Customize sticky note colors.
- Expand and collapse note descriptions.
- Create, attach, and remove organizational tags.
- Search notes using keywords.
- Generate editable documents from existing notes.
- Download completed documents.
- Switch between light and dark mode.
- Preserve user theme preferences.

## Microservice Architecture

LightBulb! communicates with four independently running microservices through HTTP requests and responses.

| Microservice | Port | Purpose |
|---|---|---|
| [Tagging](https://github.com/HectFuen/Tagging-microservice) | 3001 | Creates and manages tags associated with notes. |
| [Search](https://github.com/HectFuen/Search-microservice) | 3002 | Filters notes based on keyword searches. |
| [Document Builder](https://github.com/HectFuen/Document-Builder-microservice) | 3003 | Generates documents from note titles and descriptions. |
| [Settings](https://github.com/jeremy-lammon/CS361-Settings-Microservice) | 3004 | Stores and retrieves user preferences. |

Each microservice operates in a separate process from the main application.

The Settings microservice was developed by Jeremy Lammon and requires CORS configuration for integration with LightBulb!.

## Technologies Used

- HTML5
- CSS3
- JavaScript
- Node.js
- Express.js
- SQLite
- REST APIs
- Git and GitHub

## Project Structure

    LightBulb/
        ├── index.html
        ├── style.css
        ├── script.js
        └── README.md

The four microservices are maintained separately from the main application.

## Getting Started

1. Clone this repository:
    git clone https://github.com/HectFuen/LightBulb.git

2. Install and configure the four required microservices.
3. Start each microservice on its designated port.
4. Open the main application using a local web server, such as VS Code Live Server.

Detailed microservice setup instructions will be available in their respective repositories.

## Testing
The final course implementation successfully passed 20 functional integration tests covering the main application and its microservice integrations.

## Development
LightBulb! was developed as a software engineering project for CS361 at Oregon State University.

The project demonstrates practical experience with:

- Agile software development
- API Integration
- Software Testing
- Version Control
- Collaborative development
- UI design
- Microservice architecture

## Future Improvements
- Drag-and-drop sticky note organization
- Expanded document formatting options
- Project folders and workspaces
- Improved responsive design
- Additional document export formats

## Credits

**Main Application Developer:** Hector Fuentes

**Tagging, Search, and Document Builder:** Hector Fuentes

**Settings Microservice:** Jeremy Lammon

Developed as part of Oregon State Univeristy's Computer Science program.

---

*For that LightBulb! moment!*
