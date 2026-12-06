
const http = require("http");

const PORT = 3000;

const server = http.createServer(async (req, res) => {

    res.setHeader("Content-Type", "application/json");
    res.setHeader("Access-Control-Allow-Origin", "*");

    try {

        let apiUrl;

        const url = new URL(req.url, "http://localhost:3000");

        if (req.method !== "GET") {
            res.writeHead(404);
            res.end(JSON.stringify({ message: "Route not found" }));
            return;
        }

        if (url.pathname === "/api/recipes") {

            apiUrl = "https://dummyjson.com/recipes";

        } else if (url.pathname === "/api/recipes/search") {

            const query = url.searchParams.get("q") || "";

            apiUrl = `https://dummyjson.com/recipes/search?q=${encodeURIComponent(query)}`;

        } else if (/^\/api\/recipes\/\d+$/.test(url.pathname)) {

            const id = url.pathname.split("/").pop();

            apiUrl = `https://dummyjson.com/recipes/${id}`;

        } else {

            res.writeHead(404);

            res.end(JSON.stringify({
                message: "Route not found"
            }));

            return;
        }

        const response = await fetch(apiUrl);

        if (!response.ok) {
            throw new Error("Failed to fetch recipes");
        }

        const data = await response.json();

        res.writeHead(200);

        res.end(JSON.stringify(data));

    } catch (error) {

        console.error(error.message);

        res.writeHead(500);

        res.end(JSON.stringify({
            message: "Something went wrong"
        }));

    }

});

server.listen(PORT, () => {

    console.log(`Server running at http://localhost:${PORT}`);

});
