import { BadRequestException } from "@nestjs/common"
import { slugify } from "transliteration"

export function makeSlug(name:string):string{
    const slug = slugify(name)
    if(!slug){
        throw new BadRequestException('Не получилось составить slug таким названием')
    }
    return slug;
}