import { HttpException, HttpStatus, Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
    constructor(
        private usersService: UsersService,
        private jwtService: JwtService,
    ) { }

    async validateUser(email: string, pass: string): Promise<any> {
        const user = await this.usersService.findOneByEmail(email);
        console.log(user);
        if (!user) {
            return "User not found"
        }
        console.log("user password is here", pass, email)
        if (user && (await bcrypt.compare(pass, user.password))) {
            const { password, ...result } = user['dataValues'];
            return result;
        }
        return null;
    }

    async login(email: string, pass: string): Promise<any> {

        const user = await this.usersService.findOneByEmail(email);
        console.log(user);
        if (!user) {
            return "User not found"
        }
        console.log("user password is here", pass, email)
        const isPassowrdValid = await bcrypt.compare(pass, user.password);
        if (!isPassowrdValid) {
            throw new HttpException('Password is not valid', HttpStatus.BAD_REQUEST);
        }

        const payload = { email: user.email, sub: user.id };
        console.log("payload is here", payload)
        return {
            access_token: this.jwtService.sign(payload),
            user: user,
        };
    }

    async register(userDto: any) {
        const hashedPassword = await bcrypt.hash(userDto.password, 10);
        const newUser = await this.usersService.create({
            ...userDto,
            password: hashedPassword,
        });
        const { password, ...result } = newUser['dataValues'];
        return result;
    }
}
