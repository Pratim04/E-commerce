const healthCheck = (req, res) => {
    res.status(200).json({ status: "Chill bro!" });
}

const apiStatus = (req, res) => {
    res.json({"message": "what the hell are u doing here?!"});
}

module.exports = {healthCheck, apiStatus};