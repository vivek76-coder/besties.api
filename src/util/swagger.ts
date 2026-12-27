import StorageApiDoc from "../swagger/storage.swagger"

const swaggerConfig = {
    openapi: "3.0.0",
    info: {
        title: "besties official api",
        description: "all the private nad public api are listed",
        version: "1.0.0",
        contact : {
            name: "vivek Singh",
            email: "vs2299043@gmail.com"
        }
    },
    servers: [
        {url: process.env.SERVER}
    ],
    path:{
        ...StorageApiDoc
    }
}

export default swaggerConfig