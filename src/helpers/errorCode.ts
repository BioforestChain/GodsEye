export const errorCode: { [code: string]: string } = {
    1001: "Parameter error",
    1050: "System secret is incorrect!",
    1837: "Invalid block generatorPublicKey, not a valid account publicKey",
    1817: "The added system delegate is already exist",
    1834: "The account is not delegate",
    1824: "The length of system new key must be 8 and 20 characters",
    1825: "The system new key is not allowed to have spaces",
    1826: "There must be a character and number in the system new key",
    1048: "The system old key is wrong",
    1049: "The system new key must be different from the system old key",
    1838: "The system delegate is not exist",
    1839: "The unset system delegate is not exist",
};
