import bcrypt from "bcrypt";

const password = "JK@77";

async function passwordDemo() {
    const hashedPassword = await bcrypt.hash(password, 10);
    console.log("Original password:", password);
    console.log("Hashed password:", hashedPassword);

    const isMatch = await bcrypt.compare(password, hashedPassword);
    console.log("Matched password:", isMatch);

    const isWrongMatch = await bcrypt.compare("11suhdbsjf", hashedPassword);
    console.log("Wrong password matched:", isWrongMatch);
}

await passwordDemo();
