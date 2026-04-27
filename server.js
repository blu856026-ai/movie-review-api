const http = require('http');
const fs = require('fs');

const server = http.createServer((req, res) => {

    // =========================
    // GET /reviews (ALL)
    // =========================
    if (req.url === '/reviews' && req.method === 'GET') {

        fs.readFile('reviews.json', 'utf-8', (err, data) => {
            if (err) {
                res.writeHead(500);
                res.end("Error reading file");
                return;
            }

            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(data);
        });

    }

    // =========================
    // GET /reviews/:id (ONE)
    // =========================
    else if (req.url.startsWith('/reviews/') && req.method === 'GET') {

        const id = req.url.split('/')[2];

        fs.readFile('reviews.json', 'utf-8', (err, data) => {
            if (err) {
                res.writeHead(500);
                res.end("Error reading file");
                return;
            }

            const reviews = JSON.parse(data);

            const review = reviews.find(
                r => Number(r.id) === Number(id)
            );

            if (!review) {
                res.writeHead(404);
                res.end("Review not found");
                return;
            }

            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(review));
        });

    }

    // =========================
    // POST /reviews
    // =========================
    else if (req.url === '/reviews' && req.method === 'POST') {

        let body = '';

        req.on('data', chunk => {
            body += chunk.toString();
        });

        req.on('end', () => {

            const newReview = JSON.parse(body);

            fs.readFile('reviews.json', 'utf-8', (err, data) => {
                if (err) {
                    res.writeHead(500);
                    res.end("Error reading file");
                    return;
                }

                const reviews = JSON.parse(data);

                newReview.id = reviews.length + 1;

                // shared fields
                newReview.category = newReview.category || "movie";
                newReview.genre = newReview.genre || "unknown";
                newReview.rating = newReview.rating ?? 0;
                newReview.year = newReview.year || null;
                newReview.review = newReview.review || "";

                // movie
                if (newReview.category === "movie") {
                    newReview.duration = newReview.duration || "unknown";
                }

                // tv show
                if (newReview.category === "tv show") {
                    newReview.seasons = newReview.seasons || 1;
                    newReview.episodes = newReview.episodes || 1;
                    newReview.episodeDuration = newReview.episodeDuration || "varies";
                }

                reviews.push(newReview);

                fs.writeFile('reviews.json', JSON.stringify(reviews, null, 2), (err) => {
                    if (err) {
                        res.writeHead(500);
                        res.end("Error saving data");
                        return;
                    }

                    res.writeHead(201);
                    res.end("Review added successfully");
                });
            });
        });

    }

    // =========================
    // DELETE /reviews (ALL)
    // =========================
    else if (req.url === '/reviews' && req.method === 'DELETE') {

        fs.writeFile('reviews.json', '[]', (err) => {
            if (err) {
                res.writeHead(500);
                res.end("Error clearing reviews");
                return;
            }

            res.writeHead(200);
            res.end("All reviews deleted successfully");
        });

    }

    // =========================
    // DELETE /reviews/:id (ONE)
    // =========================
    else if (req.url.startsWith('/reviews/') && req.method === 'DELETE') {

        const id = req.url.split('/')[2];

        fs.readFile('reviews.json', 'utf-8', (err, data) => {
            if (err) {
                res.writeHead(500);
                res.end("Error reading file");
                return;
            }

            let reviews = JSON.parse(data);

            const updatedReviews = reviews.filter(
                review => Number(review.id) !== Number(id)
            );

            fs.writeFile('reviews.json', JSON.stringify(updatedReviews, null, 2), (err) => {
                if (err) {
                    res.writeHead(500);
                    res.end("Error deleting review");
                    return;
                }

                res.writeHead(200);
                res.end("Review deleted successfully");
            });
        });

    }

    // =========================
    // PUT /reviews/:id
    // =========================
    else if (req.url.startsWith('/reviews/') && req.method === 'PUT') {

        const id = req.url.split('/')[2];

        let body = '';

        req.on('data', chunk => {
            body += chunk.toString();
        });

        req.on('end', () => {

            const updatedData = JSON.parse(body);

            fs.readFile('reviews.json', 'utf-8', (err, data) => {
                if (err) {
                    res.writeHead(500);
                    res.end("Error reading file");
                    return;
                }

                let reviews = JSON.parse(data);
                let found = false;

                reviews = reviews.map(review => {

                    if (Number(review.id) === Number(id)) {
                        found = true;

                        return {
                            id: review.id,

                            title: updatedData.title || review.title,
                            category: updatedData.category || review.category,
                            genre: updatedData.genre || review.genre,
                            rating: updatedData.rating || review.rating,
                            year: updatedData.year || review.year,
                            review: updatedData.review || review.review,

                            duration: updatedData.duration || review.duration,
                            seasons: updatedData.seasons || review.seasons,
                            episodes: updatedData.episodes || review.episodes,
                            episodeDuration: updatedData.episodeDuration || review.episodeDuration
                        };
                    }

                    return review;
                });

                if (!found) {
                    res.writeHead(404);
                    res.end("Review not found");
                    return;
                }

                fs.writeFile('reviews.json', JSON.stringify(reviews, null, 2), (err) => {
                    if (err) {
                        res.writeHead(500);
                        res.end("Error updating review");
                        return;
                    }

                    res.writeHead(200);
                    res.end("Review updated successfully");
                });
            });
        });

    }

    // =========================
    // 404 fallback
    // =========================
    else {
        res.writeHead(404);
        res.end("Route not found");
    }

});

server.listen(3000, () => {
    console.log("Server running on port 3000");
});