export interface JwtPayload {
	id: string;
	jti: string;
	version: number;
	type: 'access' | 'refresh';
}
