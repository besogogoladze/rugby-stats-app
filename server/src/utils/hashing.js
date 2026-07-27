import bcrypt from "bcryptjs";
import crypto from "crypto";

const doHashing = (value, saltRounds = 12) => bcrypt.hash(value, saltRounds);

const doHashValidation = (value, hashedValue) =>
  bcrypt.compare(value, hashedValue);

const hmacProcess = (value, key) =>
  crypto.createHmac("sha256", key).update(value).digest("hex");

export { doHashing, doHashValidation, hmacProcess };
