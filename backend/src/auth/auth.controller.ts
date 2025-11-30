import { Controller, Request, Post, UseGuards, Body } from '@nestjs/common';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService) { }

    @Post('login')
    async login(@Body() req) {
        // const user = await this.authService.validateUser(req.email, req.password);
        // if (!user) {
        //     throw new Error('Invalid credentials');
        // }
        return this.authService.login(req.email, req.password);
    }

    @Post('signup')
    async signup(@Body() createUserDto: any) {
        return this.authService.register(createUserDto);
    }
}
