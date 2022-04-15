export const SetApiTag = (apiTag: BFChainGodEyes.API_TAGS): MethodDecorator => {
    return (target, key, descriptor) => {
        // console.log(target, key, descriptor)
        Reflect.defineMetadata('apiTag', apiTag, descriptor.value!)
    }
}
