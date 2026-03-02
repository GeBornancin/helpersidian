import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { User } from '../users/user.entity';
import { Note } from '../notes/note.entity';
import { WorkspaceMember } from './workspace-member.entity';

@Entity('workspaces')
export class Workspace {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column()
  owner_id: string;

  @ManyToOne(() => User, user => user.workspaces)
  @JoinColumn({ name: 'owner_id' })
  owner: User;

  @CreateDateColumn()
  created_at: Date;

  @OneToMany(() => Note, note => note.workspace)
  notes: Note[];

  @OneToMany(() => WorkspaceMember, member => member.workspace)
  members: WorkspaceMember[];
}
