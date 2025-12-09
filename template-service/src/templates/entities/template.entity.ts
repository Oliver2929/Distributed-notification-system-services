import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';
import { TemplateVersion } from './template_version.entity';

@Entity('templates')
export class Template {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index({ unique: true })
  @Column({ type: 'varchar', length: 200 })
  code: string;

  @Column({ type: 'varchar', length: 10, default: 'en' })
  language: string;

  @OneToMany(() => TemplateVersion, (v) => v.template, { cascade: true })
  versions: TemplateVersion[];

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
