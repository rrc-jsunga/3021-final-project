// FETCH AND PARSE USER QUERY
async function receiveQuery(query) {
    try {
        const response = await fetch(`http://openlibrary.org/search.json?isbn=${query}&fields=key,title,author_name`);

        document.getElementById("noBookMatch").style.display = "none";
        document.getElementById("fetchError").style.display = "none";
        
        if(!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        return response.json();

    } catch (error) {
        console.error("Error fetching book data: ", error.message);

        document.getElementById("fetchError").style.display = "block";
    }
}

async function parseQuery(query) {
    const book = await receiveQuery(query);

    try {
        const { 
            docs: { 0: { key } },
            docs: { 0: { author_name } } 
        } = book;

        document.getElementById("noBookMatch").style.display = "none";
        document.getElementById("fetchError").style.display = "none";

        parseBookData(key, author_name);

    } catch (error) {
        document.getElementById("noBookMatch").style.display = "block";
        
        console.error("No book matches")
    }   
}



// FETCHES AND PARSE WORK JSON
async function getBook(workID) {

    try {

        const response = await fetch(`https://openlibrary.org${workID}.json`);

        if(!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        document.getElementById("noBookMatch").style.display = "none";
        document.getElementById("fetchError").style.display = "none";

        return response.json();

    } catch (error) {
        console.error("Error fetching book data: ", error.message);

        document.getElementById("fetchError").style.display = "none";
    }
}

async function parseBookData(workID, author_name) {

    const bookData = await getBook(workID);

    const { 
        description: { value } = {}, 
        title,
        covers
    } = bookData;

    console.log(bookData);

    displayBookData(bookData, author_name);
}



function displayBookData(bookData, author_name) {
    // resets bookInfo section
    let bookImage = document.getElementById("bookImage");
    bookImage.innerHTML = "";

    let bookInfo = document.getElementById("bookInfo");
    bookInfo.innerHTML = "";

    // COVER
    let cover = document.createElement("img");
    cover.setAttribute("src", `https://covers.openlibrary.org/b/id/${bookData.covers[0]}-L.jpg`);
    cover.setAttribute("alt", `A cover of ${bookData.title}`);

    // TITLE
    let title = document.createElement("h2");
    title.innerHTML = `${bookData.title}`;

    // AUTHOR 
    let author = document.createElement("h3");
    author.innerHTML = `<b>Author:</b> ${author_name}`;

    // BOOK DESCRIPTION 
    let bookDescription = document.createElement("p");
    
    let desc = bookData?.description?.value 
    ?? bookData?.description
    ?? "This book has no description in the API.";
    
    bookDescription.innerHTML = desc;

    // APPENDING
    bookImage.appendChild(cover);

    bookInfo.appendChild(title);
    bookInfo.appendChild(author);
    bookInfo.appendChild(bookDescription);

}

function load() {
    // password protection
    document.getElementById("enter").addEventListener("click", function() {
        
        let password = document.getElementById("password").value;
        
        if (password == "Password123") {
            document.getElementById("passwordProtected").style.display = "none";
        } else {
            document.getElementById("passError").style.display = "block";
        }

    });

    // default book to show
    parseBookData("/works/OL20759125W", "Silvia Moreno-Garcia");

    // resets inputs at load 
    document.getElementById("userInputs").reset();

    // listens to user query
    document.getElementById("search").addEventListener("click", function() {
        
        let query = document.getElementById("query").value;
        parseQuery(query);

    });
}

document.addEventListener("DOMContentLoaded", load);
