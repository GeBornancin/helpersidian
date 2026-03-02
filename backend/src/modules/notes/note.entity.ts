import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { Workspace } from '../workspace/workspace.entity';
import { File } from '../files/file.entity';
import { AISummary } from '../ai/ai-summary.entity';

@Entity('notes')
export class Note {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column('text')
  content: string;

  @Column({ default: 'text' })
  type: string;

  @Column()
  workspace_id: string;

  @Column()
  created_by: string;

  @ManyToOne(() => Workspace, workspace => workspace.notes)
  @JoinColumn({ name: 'workspace_id' })
  workspace: Workspace;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @OneToMany(() => File, file => file.note)
  files: File[];

  @OneToMany(() => AISummary, summary => summary.note)
  summaries: AISummary[];
}
