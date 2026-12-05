// URL where the tagging microservice is running
const TAG_API_URL = "http://localhost:3001";

// URL where the search microservice is running
const SEARCH_API_URL = "http://127.0.0.1:3002";

// URL where the document builder microservice is running
const DOCUMENT_API_URL = "http://127.0.0.1:3003";

const addNoteBtn = document.getElementById("addNoteBtn");
const notesContainer = document.getElementById("notesContainer");

// Undo Delete
const undoDeleteBtn = document.getElementById("undoDeleteBtn");
let lastDeleteNote = null;
let lastDeleteIndex = null;
let lastDeletedTags = [];
let isDeletingNote = false;

function createNote(title, description, noteColor, noteId = crypto.randomUUID()) {
    const note = document.createElement("div");
    note.className = "sticky-note";
    note.dataset.noteId = noteId;
    note.style.backgroundColor = noteColor;

    const noteTitle = document.createElement("h3");
    noteTitle.textContent = title;

    const noteDescription = document.createElement("p");
    noteDescription.textContent = description;

    note.appendChild(noteTitle);
    note.appendChild(noteDescription);

    // Build Document Button
    const buildDocumentBtn = document.createElement("button");

    buildDocumentBtn.type = "button";
    buildDocumentBtn.textContent = "📄 Build Document";
    buildDocumentBtn.className = "build-document-btn";

    buildDocumentBtn.addEventListener("click", function() {
        buildDocument(
            noteTitle.textContent,
            noteDescription.textContent
        );
    });

    note.appendChild(buildDocumentBtn);

    // Container for displaying tags attached to this note
    const tagsContainer = document.createElement("div");
    tagsContainer.className = "note-tags";

    note.appendChild(tagsContainer);

    // Load and display tags associated with this sticky note
    async function displayNoteTags() {
        const tags = await getNoteTags(note.dataset.noteId);

        tagsContainer.innerHTML = "";

        tags.forEach(function(tag) {
            const tagLabel = document.createElement("span");
            tagLabel.className = "note-tag";
            tagLabel.textContent = "🔖 " + tag;

            // Create button to remove specific tag
            const removeBtn = document.createElement("button");
            removeBtn.textContent = "x";
            removeBtn.className = "remove-tag-btn";
            removeBtn.setAttribute("aria-label", "Remove " + tag + " tag");
            removeBtn.title = "Remove Tag";

            removeBtn.addEventListener("click", async function() {
                const confirmed = confirm(
                    `Remove the "${tag}" tag from this note?`
                );

                if (!confirmed) {
                    return;
                }

                const removed = await removeNoteTag(note.dataset.noteId, tag);

                if(removed) {
                    await displayNoteTags();
                } else {
                    alert("Unable to remove tag. Please try again.");
                }
            });

            tagLabel.appendChild(removeBtn);
            tagsContainer.appendChild(tagLabel);
        });
    }

    // Display saved tags when the note loads
    displayNoteTags();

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

    // Tag Button
    const tagBtn = document.createElement("button");
    tagBtn.textContent = "🔖 Tag";
    tagBtn.className = "tag-btn";
    tagBtn.setAttribute("aria-label", "Add tag to note");
    tagBtn.title = "Add Tag";

    tagBtn.addEventListener("click", async function() {
        const tagName = prompt("Enter a tag for this note:");

        if(tagName === null || tagName.trim() === "") {
            return;
        }

        const cleanedTag = tagName.trim();

        // Create the tag or reuse an existing one
        const createdTag = await createTag(cleanedTag);

        if (!createdTag) {
            alert("Unable to create tag. Please try again.");
            return;
        }

        // Attach the tag to sticky note
        const result = await attachNoteTag(note.dataset.noteId, tagName.trim());

        if (result && result.alreadyExists) {
            alert("This note already has that tag!");
        } else if (result) {
            alert("Tag added successfully!");
            await displayNoteTags();
        } else {
            alert("Unable to add tag. Check that the tagging microservice is running.");
        }
    });

    note.appendChild(tagBtn);

    // Delete Button
    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "X";
    deleteBtn.setAttribute("aria-label", "Delete note");
    deleteBtn.title = "Delete Note";

    deleteBtn.className = "delete-btn";

    // Ask for confirmation before deleting
    deleteBtn.addEventListener("click", async function() {
        const confirmed = confirm(
            "Are you sure you want to delete this note?"
        );

        if (confirmed) {
            isDeletingNote = true;
            undoDeleteBtn.disabled = true;

            // Remember the tags so Undo Delete can restore them
            const tagsToRemember = await getNoteTags(note.dataset.noteId);
            lastDeletedTags = tagsToRemember;

            // Remember the deleted note and its position
            lastDeleteNote = note;
            lastDeleteIndex = Array.from(notesContainer.children).indexOf(note);

            // Remove the note
            note.remove();

            // Show Undo button
            undoDeleteBtn.hidden = false;

            // Save chnages after deleting a note
            saveNotes();

            // Remove the deleted note's tags associations from the microservice
            const tagsRemoved = await removeAllNoteTags(note.dataset.noteId);

            if (!tagsRemoved) {
                alert("The note was deleted, but its tags could not be cleaned up.");
            }

            isDeletingNote = false;
            undoDeleteBtn.disabled = false;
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
        const noteId = note.dataset.noteId;

        notes.push({
            title: title,
            description: description,
            color: color,
            id: noteId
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
        createNote(note.title, note.description, note.color, note.id);
    });
}

// Load saved notes when page opens
loadNotes();

// Restore the last deleted sticky note
undoDeleteBtn.addEventListener("click", async function() {
    if (lastDeleteNote === null || isDeletingNote) {
        return;
    }

    // Find where the note belonged originally
    const nextNote = notesContainer.children[lastDeleteIndex];

    // Restore the note to original position
    notesContainer.insertBefore(lastDeleteNote, nextNote || null);

    saveNotes();

    // Restore the deleted note's tags
    const restoreNoteId = lastDeleteNote.dataset.noteId;

    for (const tagName of lastDeletedTags) {
        const result = await attachNoteTag(restoreNoteId, tagName);

        if (!result || result.error) {
            console.error("Could not restore tags:", tagName);
        }
    }

    // Refresh the tags displayed on the restored note
    const restoredTags = lastDeletedNote.querySelector(".note-tags");

    if (restoredTags) {
        // The original tag elements are already part of the restored note
        // because Undo restores the same DOM element.
    }

    lastDeletedTags = [];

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

// Tagging Microservice Integration

// Retrieve tags associated with a specific note
async function getNoteTags(noteId) {
    try {
        const response = await fetch(
            `${TAG_API_URL}/recordtags/${encodeURIComponent(noteId)}`
        );

        if(!response.ok) {
            throw new Error("Failed to retrieve tags");
        }

        const tags = await response.json();
        return tags;
    } catch (error) {
        console.error("Error retrieving tags:", error);
        return [];
    }
}

// Attach a tag to a specific sticky note
async function attachNoteTag(noteId, tagName) {
    try {
        const response = await fetch(`${TAG_API_URL}/recordtags`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                tag_name: tagName,
                record_id: noteId
            })
        });

        if (response.status === 409) {
            return { alreadyExists: true };
        }

        if (!response.ok) {
            throw new Error("Failed to attach tag");
        }

        const result = await response.json();
        return result;

    } catch (error) {
        console.error("Error attaching tag:", error);
        return null;
    }
}

// Create a new tag in the tagging microservice
async function createTag(tagName) {
    try {
        const response = await fetch(`${TAG_API_URL}/tags`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                tag_name: tagName
            })
        });

        if (response.status === 409) {
            return { alreadyExists: true };
        }

        if (!response.ok) {
            throw new Error("Failed to create tag");
        }

        return await response.json();

    } catch (error) {
        console.error("Error creating tag:", error);
        return null;
    }
}

// Remove a specific tag from a sticky note
async function removeNoteTag(noteId, tagName) {
    try {
        const response = await fetch(
            `${TAG_API_URL}/recordtags/${encodeURIComponent(noteId)}/${encodeURIComponent(tagName)}`,
            {
                method: "DELETE"
            }
        );

        if (!response.ok) {
            throw new Error("Failed to remove tag");
        }

        return true;

    } catch (error) {
        console.error("Error removing tag:", error);
        return false;
    }
}

// Remove all tag associations for a sticky note
async function removeAllNoteTags(noteId) {
    try {
        const response = await fetch(
            `${TAG_API_URL}/recordtags/${encodeURIComponent(noteId)}`,
            {
                method: "DELETE"
            }
        );

        if (!response.ok) {
            throw new Error("Failed to remove note tags");
        }

        return true;
    } catch (error) {
        console.error("Error removing all note tags:", error);
        return false;
    }
}

// Search Microservice Integration
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const clearSearchBtn = document.getElementById("clearSearchBtn");
const searchStatus = document.getElementById("searchStatus");

// Search saved sticky notes
async function searchNotes() {
    const keyword = searchInput.value.trim();
    
    if (keyword === "") {
        clearSearch();
        return;
    }

    const notes = JSON.parse(
        localStorage.getItem("lightbulbNotes") || "[]"
    );

    searchStatus.textContent = "Searching...";
    searchBtn.disabled = true;
    clearSearchBtn.disabled = true;

    try {
        // Send the keyword and notes to the microservice
        const response = await fetch(SEARCH_API_URL + "/search", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                keyword: keyword,
                notes: notes
            })
        });

        if (!response.ok) {
            throw new Error("Search request failed");
        }

        // Recieve matching notes
        const data = await response.json();

        const matchingIds = data.results.map(note => String(note.id));

        // Hide notes that do not match
        document.querySelectorAll(".sticky-note").forEach(note => {
            note.hidden = !matchingIds.includes(note.dataset.noteId);
        });

        if (data.count === 0) {
            searchStatus.textContent = "No matching notes found.";
        } else {
            searchStatus.textContent =
                data.count + " matching note(s) found.";
        }

    } catch (error) {
        console.error("Search error:", error);
        clearSearch();
        searchStatus.textContent =
            "Unable to search. Check that the Search microservice is running.";
    } finally {
        searchBtn.disabled = false;
        clearSearchBtn.disabled = false;
    }
}

// Clear search and display all notes
function clearSearch() {
    searchInput.value = "";
    searchStatus.textContent = "";

    document.querySelectorAll(".sticky-note").forEach(note => {
        note.hidden = false;
    });
}

// Search button
searchBtn.addEventListener("click", searchNotes);

// Clear button
clearSearchBtn.addEventListener("click", clearSearch);

// Allow searching by pressing Enter
searchInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter" && !searchBtn.disabled) {
        searchNotes();
    }
});

// Document Builder Microservice
const documentEditor = document.getElementById("documentEditor");
const documentTitle = document.getElementById("documentTitle");
const documentContent = document.getElementById("documentContent");
const documentStatus = document.getElementById("documentStatus");

const downloadDocumentBtn = document.getElementById("downloadDocumentBtn");
const closeDocumentBtn = document.getElementById("closeDocumentBtn");

async function buildDocument(title, description) {
    documentEditor.hidden = false;
    documentTitle.value = "";
    documentContent.value = "";
    documentStatus.textContent = "Building document...";

    try {
        const response = await fetch(
            DOCUMENT_API_URL + "/build-document", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    title: title,
                    description: description
                })
            }
        );

        if (!response.ok) {
            throw new Error("Document request failed");
        }

        const data = await response.json();

        documentTitle.value = data.document.title;
        documentContent.value = data.document.content;

        documentStatus.textContent =
            "Document created successfully.";

    } catch (error) {
        console.error("Document Builder error:", error);

        documentStatus.textContent =
        "Unabble to build document. Check the microservice.";
    }

    documentEditor.scrollIntoView({
        behavior: "smooth"
    });
}

// Download the edited document
downloadDocumentBtn.addEventListener("click", function() {
    const title = documentTitle.value.trim();
    const content = documentContent.value;

    if (!title || !content.trim()) {
        documentStatus.textContent =
            "Please provide a title and content.";
        return;
    }

    // Create a text file
    const documentText = title + "\n\n" + content;
    const blob = new Blob([documentText], {
        type: "text/plain"
    });

    // Create a temporary download link
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = title.replace(/[^a-zA-Z0-9_-]/g, "_") + ".txt";

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(function() {
        URL.revokeObjectURL(url);
    }, 1000);

    documentStatus.textContent = "Downlaod document started.";
});

// Close the Document Builder
closeDocumentBtn.addEventListener("click", function() {
    documentEditor.hidden = true;

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
});

// Settings Microservice
const SETTINGS_API_URL = "http://127.0.0.1:3004";
const themeToggle = document.getElementById("themeToggle");

let settingsId = localStorage.getItem("settingsId");
let currentTheme = "light";

function applyTheme(theme) {
    currentTheme = theme;

    document.body.classList.toggle("dark-mode", theme === "dark");

    themeToggle.textContent = theme === "dark"
        ? "☀️ Light Mode"
        : "🌙 Dark Mode";
}

async function createSettings() {
    const response = await fetch(SETTINGS_API_URL + "/settings", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            source: "LightBulb",
            settings: {
                theme: "light"
            }
        })
    });

    if (!response.ok) {
        throw new Error("Unable to create settings");
    }

    const data = await response.json();

    settingsId = data.id;
    localStorage.setItem("settingsId", settingsId);

    applyTheme("light");
}

async function loadSettings() {
    try {
        if (!settingsId) {
            await createSettings();
            return;
        }

        const response = await fetch(
            SETTINGS_API_URL + "/settings/" +
            settingsId + "?source=LightBulb"
        );

        if (!response.ok) {
            throw new Error("Unable to retrieve settings");
        }

        const data = await response.json();
        const settings = JSON.parse(data.setting);

        applyTheme(settings.theme);

    } catch (error) {
        console.error("Settings error:", error);
    }
}

async function updateSettings(theme) {
    try {
        const response = await fetch(
            SETTINGS_API_URL + "/settings/" + settingsId,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    source: "LightBulb",
                    settings: {
                        theme: theme
                    }
                })
            }
        );

        if (!response.ok) {
            throw new Error("Unable to update settings");
        }

        applyTheme(theme);

    } catch (error) {
        console.error("Settings update error:", error);
    }
}

themeToggle.disabled = true;
themeToggle.addEventListener("click", async function() {
    const newTheme = currentTheme === "light"
        ? "dark"
        : "light";

    themeToggle.disabled = true
    await updateSettings(newTheme);
    themeToggle.disabled = false;
});

loadSettings().then(function() {
    themeToggle.disabled = !settingsId;
});
