import { Column, DataType, Model, Table } from 'sequelize-typescript';

@Table
export class User extends Model {
    @Column({
        type: DataType.UUID,
        defaultValue: DataType.UUIDV4,
        primaryKey: true,
    })
    declare id: string;

    @Column({
        type: DataType.STRING,
        allowNull: false,
    })
    declare name: string;

    @Column({
        type: DataType.STRING,
        allowNull: false,
        unique: true,
    })
    declare email: string;

    @Column({
        type: DataType.STRING,
        allowNull: false,
        unique: true,
    })
    declare username: string;

    @Column({
        type: DataType.STRING,
        allowNull: true,
    })
    declare phone: string;

    @Column({
        type: DataType.STRING,
        allowNull: false,
    })
    declare password: string;

    @Column({
        type: DataType.STRING,
        allowNull: false,
    })
    declare source: string;

    @Column({
        type: DataType.STRING,
        allowNull: false,
    })
    declare destination: string;

    @Column({
        type: DataType.STRING,
        allowNull: true,
    })
    declare avatarUrl: string;

    @Column({
        type: DataType.STRING,
        allowNull: true,
    })
    declare refreshToken: string;
}
