
const StorageApiDoc ={
    "/storage/downoad": {
        summary: "generate signed url for download",
        requestBody: {
            required: true,
            content:{
                "application/json":{
                    schema: {
                        type: "object",
                        properties: {
                            path: {
                                type: "stirng",
                                example: "folder/file.ext"
                            }
                        }
                    }
                }
            }
        },
        responses:{
            200: {
                description: "success",
                content:{
                    "application/json":{
                        schema:{
                            type: "object",
                            properties:{
                                url: {
                                    type: "string",
                                    example: "signed url valid for 60 second"
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

export default StorageApiDoc