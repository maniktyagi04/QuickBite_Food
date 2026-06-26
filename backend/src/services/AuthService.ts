import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../config/db';
import { User, Customer, Admin } from '../domain';

const JWT_SECRET = process.env.JWT_SECRET || 'quickbite_super_secret_key';

export class AuthService {
  /**
   * Registers a new user and returns a domain User subclass instance.
   */
  public async register(name: string, email: string, passwordText: string, role: string, extra?: string): Promise<User> {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new Error("Email already registered");
    }

    const hashedPassword = await bcrypt.hash(passwordText, 10);
    const dbUser = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: role.toUpperCase() === 'ADMIN' ? 'ADMIN' : 'CUSTOMER'
      }
    });

    return this.mapToDomain(dbUser, extra);
  }

  /**
   * Authenticates user, returns domain User subclass instance and JWT token.
   */
  public async login(email: string, passwordText: string): Promise<{ user: User, token: string }> {
    const dbUser = await prisma.user.findUnique({ where: { email } });
    if (!dbUser) {
      throw new Error("Invalid credentials");
    }

    const matches = await bcrypt.compare(passwordText, dbUser.password);
    if (!matches) {
      throw new Error("Invalid credentials");
    }

    const userObj = this.mapToDomain(dbUser);
    const token = jwt.sign(
      { id: userObj.id, email: userObj.email, role: userObj.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    return { user: userObj, token };
  }

  /**
   * Maps a database user row to a domain model object (Customer or Admin).
   */
  public mapToDomain(dbUser: any, extra?: string): User {
    if (dbUser.role === 'ADMIN') {
      return new Admin(dbUser.id, dbUser.name, dbUser.email, dbUser.password, extra || 'General Management');
    } else {
      return new Customer(dbUser.id, dbUser.name, dbUser.email, dbUser.password, extra || 'Default Delivery Address');
    }
  }
}
