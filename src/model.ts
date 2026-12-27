// import "dotenv/config"

// import { openai } from "@ai-sdk/openai"

// export const model = openai("gpt-6-luna")

// export const embeddingModel = openai.embedding("text-embedding-3-small")


import "dotenv/config"

import {openai} from "@ai-sdk/openai"


export const model = openai("gpt-6-luna")

export const embeddingModel = openai.embedding("text-embedding-3-small")