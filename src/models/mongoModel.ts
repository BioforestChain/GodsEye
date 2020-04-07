type MongooseDocument = import("mongoose").Document;
export type VersionMongoDBModel = import("./version").Version & MongooseDocument;

export declare type MongoModel = import("mongoose").Connection & {
    modVersion: import("mongoose").Model<VersionMongoDBModel>;
};
