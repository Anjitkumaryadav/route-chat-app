import { IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class FilterUserDto {
    @ApiPropertyOptional({ description: 'Filter by username' })
    @IsString()
    @IsOptional()
    username?: string;

    @ApiPropertyOptional({ description: 'Filter by email' })
    @IsString()
    @IsOptional()
    email?: string;

    @ApiPropertyOptional({ description: 'Filter by name' })
    @IsString()
    @IsOptional()
    name?: string;
}
