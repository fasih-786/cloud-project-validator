exports.handler = async (event) => {
    try {

        // Allow only POST requests
        if (event.httpMethod !== "POST") {
            return {
                statusCode: 405,
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    success: false,
                    message: "Only POST requests are allowed"
                })
            };
        }

        // Check if file upload exists
        if (!event.body) {
            return {
                statusCode: 400,
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    success: false,
                    message: "No file received"
                })
            };
        }

        // SUCCESS RESPONSE
        return {
            statusCode: 200,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                success: true,
                message: "✅ ZIP upload received successfully"
            })
        };

    } catch (err) {

        return {
            statusCode: 500,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                success: false,
                message: err.message
            })
        };
    }
};