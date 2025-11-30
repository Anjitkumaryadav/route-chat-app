import { Column, DataType, Model, Table, ForeignKey, BelongsTo } from 'sequelize-typescript';
import { User } from '../../users/models/user.model';

@Table
export class FriendRequest extends Model {
    @Column({
        type: DataType.UUID,
        defaultValue: DataType.UUIDV4,
        primaryKey: true,
    })
    declare id: string;

    @ForeignKey(() => User)
    @Column({
        type: DataType.UUID,
        allowNull: false,
    })
    declare senderId: string;

    @BelongsTo(() => User, 'senderId')
    declare sender: User;

    @ForeignKey(() => User)
    @Column({
        type: DataType.UUID,
        allowNull: false,
    })
    declare receiverId: string;

    @BelongsTo(() => User, 'receiverId')
    declare receiver: User;

    @Column({
        type: DataType.ENUM('pending', 'accepted', 'rejected'),
        defaultValue: 'pending',
    })
    declare status: string;
}
