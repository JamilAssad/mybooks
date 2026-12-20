async function loadBooks() {
  try {
    const response = await fetch("/books");
    const books = await response.json();

    const booksList = document.getElementById("books-list");

    booksList.innerHTML = "";

    books.forEach((book) => {
      const bookElement = document.createElement("div");

      bookElement.innerHTML = `
        <h3>${book.title}</h3>
        <p>Author: ${book.author}</p>
        <p>Publication Year: ${book.publication_year}</p>
      `;

      booksList.appendChild(bookElement);
    });
  } catch (error) {
    console.error("Error loading books:", error);
  }
}

let currentUptime = 0;
function formatUptime(totalSeconds) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return `${hours}h ${minutes}m ${seconds}s`;
}
async function loadAppInfo() {
  try {
    const response = await fetch("/info");
    const info = await response.json();

    document.getElementById("app-version").textContent = info.version;

    document.getElementById("deployment-time").textContent = new Date(
      info.deploymentTime,
    ).toLocaleString("nl-BE", {
      timeZone: "Europe/Brussels",
    });

    currentUptime = Math.floor(info.uptime);

    document.getElementById("app-uptime").textContent =
      formatUptime(currentUptime);
    setInterval(() => {
      currentUptime++;

      document.getElementById("app-uptime").textContent =
        formatUptime(currentUptime);
    }, 1000);
  } catch (error) {
    console.error("Error loading application information:", error);
  }
}

loadBooks();
loadAppInfo();

const bookForm = document.getElementById("book-form");

const formMessage = document.getElementById("form-message");

bookForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const title = document.getElementById("title").value;
  const author = document.getElementById("author").value;
  const publicationYear = Number(
    document.getElementById("publication-year").value,
  );

  try {
    const response = await fetch("/books", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title,
        author,
        publicationYear,
      }),
    });

    if (!response.ok) {
      throw new Error("Failed to add book");
    }

    const result = await response.json();

    console.log(result);

    await loadBooks();

    formMessage.textContent = "Book added successfully!";
    formMessage.className = "success";

    bookForm.reset();
  } catch (error) {
    console.error("Error adding book:", error);

    formMessage.textContent = "Failed to add book. Please try again.";
    formMessage.className = "error";
  }
});
