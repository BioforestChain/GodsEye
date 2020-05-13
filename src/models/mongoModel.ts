type MongooseDocument = import("mongoose").Document;

export type VersionModel = import("./version").Version & MongooseDocument;
export type UserModel = import("./user").User & MongooseDocument;
export type NodeModel = import("./node").Node & MongooseDocument;

export declare type MongoModel = import("mongoose").Connection & {
    modVersion: import("mongoose").Model<VersionModel>;
    modUser: import("mongoose").Model<UserModel>;
    modNode: import("mongoose").Model<NodeModel>;
};
