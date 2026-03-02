import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Note } from '../notes/note.entity';

@Entity('ai_summaries')
export class AISummary {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  note_id: string;

  @Column('text')
  summary_text: string;

  @ManyToOne(() => Note, note => note.summaries)
  @JoinColumn({ name: 'note_id' })
  note: Note;

  @CreateDateColumn()
  created_at: Date;
}
