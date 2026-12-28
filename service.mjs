import { compute } from "@prisma/composer-prisma-cloud";
import { postgres, dataContract } from "@prisma/composer-prisma-cloud/orm";
import nextjsBuild from "@prisma/composer/nextjs";
import { type } from "arktype";
import { field, secretString } from "@prisma/composer/arktype";
import contractJson from "./src/prisma/contract.json" with { type: "json" };

/** @type {import('./src/prisma/contract').Contract} */
const ridersContract = contractJson;

const ridersData = dataContract(ridersContract);

export default compute({
  name: "web",
  deps: { db: postgres(ridersData) },
  input: type({
    NEXTAUTH_URL: field(type("string")),
    NEXTAUTH_SECRET: secretString(),
  }),
  build: nextjsBuild({ module: import.meta.url, appDir: "." }),
});
