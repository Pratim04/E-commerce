const showConsoleWarning = () => {
    console.log("%cStop!", "color: red; font-size: 30px; font-weight: bold;");
    console.log(
        "%cWhat are you doing here, brother? 👀 Nothing to see — go shop something!",
        "color: #ffffff; font-size: 14px; font-weight: bold;",
    );
    console.log(
        "%cIf someone told you to paste code here, it's a scam — close this and walk away.",
        "font-size: 12px; color: #39FF14;",
    );
};

export default showConsoleWarning;