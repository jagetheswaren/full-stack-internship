import "dotenv/config";
import jwt from "jsonwebtoken";

const user = {
  id: "JK-user-7",
  name: "JK",
  email: "JK@Jamil.com",
};

async function jwtDemo() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET must be set in .env");
  }

  const token = jwt.sign(
    { id: user.id, name: user.name, email: user.email },
    secret,
    { expiresIn: "1h" },
  );
  console.log("JWT:", token);

  const decoded = jwt.verify(token, secret);
  console.log("Verified token data:", decoded);
  console.log("User id:", decoded.id);
  console.log("User email:", decoded.email);

  try {
    jwt.verify(`${token}123`, secret);
    throw new Error("The modified token was unexpectedly accepted");
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      console.log("Modified token rejected:", error.message);
      return;
    }

    throw error;
  }
}

jwtDemo().catch((error) => {
  console.error("JWT demo failed:", error.message);
  process.exitCode = 1;
});
