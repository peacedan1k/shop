import { registerDecorator, ValidationArguments, ValidationOptions } from 'class-validator';

// randomUUID() даёт UUID v4 в нижнем регистре, поэтому регистр и версию проверяем строго
const IMAGE_KEY_REGEX =
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.jpg$/;

export function IsImageKey(options?: ValidationOptions) {
    return function (object: object, propertyName: string) {
        registerDecorator({
            name: 'isImageKey',
            target: object.constructor,
            propertyName,
            options,
            validator: {
                validate(value: unknown) {
                    return typeof value === 'string' && IMAGE_KEY_REGEX.test(value);
                },
                defaultMessage(args: ValidationArguments) {
                    return `${args.property} должен иметь вид <uuid>.jpg`;
                },
            },
        });
    };
}