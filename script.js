const addNoteBtn = document.getElementById("addNoteBtn");
const notesContainer = document.getElementById("notesContainer");

// Undo Delete
const undoDeleteBtn = document.getElementById("undoDeleteBtn");
let lastDeleteNote = null;
let lastDeleteIndex = null;

function createNote(title, description, noteColor) {
    const note = document.createElement("div");
    note.className = "sticky-note";
    note.style.backgroundColor = noteColor;

    const noteTitle = document.createElement("h3");
    noteTitle.textContent = title;

    const noteDescription = document.createElement("p");
    noteDescription.textContent = description;

    note.appendChild(noteTitle);
    note.appendChild(noteDescription);

    // Edit Button
    const editBtn = document.createElement("button");
    editBtn.textContent = "✎";
    editBtn.className = "edit-btn";
    editBtn.setAttribute("aria-label", "Edit note");
    editBtn.title = "Edit Note";

    editBtn.addEventListener("click", function() {
        const newTitle = prompt("Edit your idea title:", noteTitle.textContent);

        if (newTitle === null) {
            return;
        }

        if (newTitle.trim() === "") {
            alert("Your note must have a title.");
            return;
        }

        const newDescription = prompt(
            "Edit your idea description:",
            noteDescription.textContent
        );

        if (newDescription === null) {
            return;
        }

        noteTitle.textContent = newTitle.trim();
        noteDescription.textContent = newDescription;

        // Save the updated note
        saveNotes();
    });

    note.appendChild(editBtn);

    // Delete Button
    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "X";
    deleteBtn.setAttribute("aria-label", "Delete note");
    deleteBtn.title = "Delete Note";

    deleteBtn.className = "delete-btn";

    // Ask for confirmation before deleting
    deleteBtn.addEventListener("click", function() {
        const confirmed = confirm(
            "Are you sure you want to delete this note?"
        );

        if (confirmed) {
            // Remember the deleted note and its position
            lastDeleteNote = note;
            lastDeleteIndex = Array.from(notesContainer.children).indexOf(note);

            // Remove the note
            note.remove();

            // Show Undo button
            undoDeleteBtn.hidden = false;

            // Save chnages after deleting a note
            saveNotes();
        }
    });

    note.appendChild(deleteBtn);
    notesContainer.appendChild(note);
}
addNoteBtn.addEventListener("click", function() {
    const title = prompt("What is your idea called?");

    if (title === null || title.trim() === "") {
        return;
    }

    const description = prompt("Describe your idea:");

    if (description === null) {
        return;
    }

    const color = prompt(
        "Choose a sticky note color: yellow, pink, blue, or green"
    );

    if (color === null) {
        return;
    }

    const colors = {
        yellow: "#FFF3A3",
        pink: "#FFD6E7",
        blue: "#CDEBFF",
        green: "#D8F5C0"
    };

    const selectedColor = color.trim().toLowerCase();
    const noteColor = colors[selectedColor] || colors.yellow;

    // Create the sticky note
    createNote(title, description, noteColor);

    // Save notes when a new note is created
    saveNotes();
});

// Save all sticky notes to localStorage
function saveNotes() {
    const notes = [];

    document.querySelectorAll(".sticky-note").forEach(function(note) {
        const title = note.querySelector("h3").textContent;
        const description = note.querySelector("p").textContent;
        const color = note.style.backgroundColor;

        notes.push({
            title: title,
            description: description,
            color: color
        });
    });

    localStorage.setItem("lightbulbNotes", JSON.stringify(notes));
}

// Load saved sticky notes
function loadNotes() {
    const savedNotes = JSON.parse(
        localStorage.getItem("lightbulbNotes") || "[]"
    );

    savedNotes.forEach(function(note) {
        createNote(note.title, note.description, note.color);
    });
}

// Load saved notes when page opens
loadNotes();

// Restore the last deleted sticky note
undoDeleteBtn.addEventListener("click", function() {
    if (lastDeleteNote === null) {
        return;
    }

    // Find where the note belonged originally
    const nextNote = notesContainer.children[lastDeleteIndex];

    // Restore the note to original position
    notesContainer.insertBefore(lastDeleteNote, nextNote || null);

    saveNotes();

    // Reset the Undo feature
    lastDeleteNote = null;
    lastDeleteIndex = null;
    undoDeleteBtn.hidden = true;
});

// Alternative sticky note form
const noteForm = document.getElementById("noteForm");

noteForm.addEventListener("submit", function(event) {
    // Prevent the page from refreshing
    event.preventDefault();

    // Get information from the form
    const title = document.getElementById("noteTitle").value.trim();
    const description = document.getElementById("noteDescription").value;
    const color = document.getElementById("noteColor").value;

    // Make sure the title is not empty
    if (title === "") {
        alert("Your note must have a title.");
        return;
    }
    
    // Convert the selected color to its hex code
    const colors = {
        yellow: "#FFF3A3",
        pink: "#FFD6E7",
        blue: "#CDEBFF",
        green: "#D8F5C0"
    };

    const noteColor = colors[color];

    // Create and save the note
    createNote(title, description, noteColor);
    saveNotes();

    noteForm.reset();
});
