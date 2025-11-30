import { IsEmail, IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateUserDto {
    @ApiProperty({ example: 'john_doe', description: 'Unique username' })
    @IsString()
    @IsNotEmpty()
    username: string;

    @ApiProperty({ example: 'john@example.com', description: 'Unique email address' })
    @IsEmail()
    @IsNotEmpty()
    email: string;

    @ApiProperty({ example: 'password123', description: 'Password (min 6 chars)' })
    @IsString()
    @IsNotEmpty()
    @MinLength(6)
    password: string;

    @ApiProperty({ example: 'John Doe', description: 'Full name' })
    @IsString()
    @IsNotEmpty()
    name: string;

    @ApiProperty({ example: 'google', description: 'Source of registration' })
    @IsString()
    @IsNotEmpty()
    source: string;

    @ApiProperty({ example: 'web', description: 'Destination platform' })
    @IsString()
    @IsNotEmpty()
    destination: string;

    @ApiPropertyOptional({ example: '+1234567890', description: 'Phone number' })
    @IsString()
    @IsOptional()
    phone?: string;

    @ApiPropertyOptional({ example: 'https://example.com/avatar.jpg', description: 'Avatar URL' })
    @IsString()
    @IsOptional()
    avatarUrl?: string;
}
