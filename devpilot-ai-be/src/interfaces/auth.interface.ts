import { Request } from 'express';
import { IUser } from './user.interface';

export interface DataStoredInToken {
  userId: string;
}

export interface TokenData {
  token: string;
  expiresIn: number;
}

export interface RequestWithUser extends Request {
  user: IUser;
}
