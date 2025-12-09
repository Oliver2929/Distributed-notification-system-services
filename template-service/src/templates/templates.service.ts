import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan } from 'typeorm';
import { Template } from './entities/template.entity';
import { TemplateVersion } from './entities/template_version.entity';
import { CreateTemplateDto } from './dto/create_template.dto';
import { CreateTemplateVersionDto } from './dto/create_template_version.dto';
import * as handlebars from 'handlebars';

@Injectable()
export class TemplatesService {
  private readonly logger = new Logger(TemplatesService.name);

  constructor(
    @InjectRepository(Template) private templateRepo: Repository<Template>,
    @InjectRepository(TemplateVersion)
    private versionRepo: Repository<TemplateVersion>,
  ) {}

  async create_template(dto: CreateTemplateDto) {
    let template = await this.templateRepo.findOne({
      where: { code: dto.code },
    });
    if (!template) {
      template = this.templateRepo.create({
        code: dto.code,
        language: dto.language || 'en',
      });
      await this.templateRepo.save(template);
    }

    const version = this.versionRepo.create({
      template,
      version: 1,
      title: dto.title,
      html: dto.html,
      active: true,
      metadata: dto.metadata || {},
    });

    await this.versionRepo.save(version);

    return {
      success: true,
      message: 'template_created',
      data: { code: dto.code, version: 1 },
    };
  }

  async create_version(dto: CreateTemplateVersionDto) {
    const template = await this.templateRepo.findOne({
      where: { code: dto.code },
    });
    if (!template) {
      throw new NotFoundException('template_not_found');
    }

    const last = await this.versionRepo.findOne({
      where: { template: { id: template.id } },
      order: { version: 'DESC' },
    });
    const nextVersion = (last?.version || 0) + 1;

    const version = this.versionRepo.create({
      template,
      version: dto.version || nextVersion,
      title: dto.title,
      html: dto.html,
      active: dto.active ?? true,
      metadata: dto.metadata || {},
    });

    if (dto.active) {
      await this.versionRepo.update(
        { template: { id: template.id } },
        { active: false },
      );
      version.active = true;
    }

    await this.versionRepo.save(version);

    return {
      success: true,
      message: 'version_created',
      data: { code: dto.code, version: version.version },
    };
  }

  async list_templates(page = 1, limit = 10, search?: string) {
    const skip = (page - 1) * limit;

    const qb = this.templateRepo
      .createQueryBuilder('t')
      .leftJoinAndSelect('t.versions', 'v');

    if (search) {
      qb.andWhere('t.code ILIKE :search OR v.title ILIKE :search', {
        search: `%${search}%`,
      });
    }

    qb.orderBy('t.updated_at', 'DESC').skip(skip).take(limit);

    const [result, total] = await qb.getManyAndCount();

    const total_pages = Math.ceil(total / limit);
    return {
      success: true,
      message: 'ok',
      data: result.map((t) => ({
        id: t.id,
        code: t.code,
        language: t.language,
        versions: t.versions.map((v) => ({
          id: v.id,
          version: v.version,
          title: v.title,
          active: v.active,
          created_at: v.created_at,
        })),
        created_at: t.created_at,
        updated_at: t.updated_at,
      })),
      meta: {
        total,
        limit,
        page,
        total_pages,
        has_next: page < total_pages,
        has_previous: page > 1,
      },
    };
  }

  async get_template_latest(code: string) {
    const template = await this.templateRepo.findOne({
      where: { code },
      relations: ['versions'],
    });
    if (!template) throw new NotFoundException('template_not_found');

    const latest = template.versions.sort((a, b) => b.version - a.version)[0];
    if (!latest) throw new NotFoundException('no_versions');

    return {
      success: true,
      message: 'ok',
      data: {
        code: template.code,
        language: template.language,
        version: latest.version,
        title: latest.title,
        html: latest.html,
        metadata: latest.metadata,
      },
    };
  }

  async render_template(
    code: string,
    variables: Record<string, any>,
    language?: string,
  ) {
    const query = this.versionRepo
      .createQueryBuilder('v')
      .leftJoinAndSelect('v.template', 't')
      .where('t.code = :code', { code })
      .andWhere('v.active = true');

    if (language) {
      query.andWhere('t.language = :language', { language });
    }

    query.orderBy('v.version', 'DESC').limit(1);

    const version = await query.getOne();
    if (!version) throw new NotFoundException('active_template_not_found');

    const compiled = handlebars.compile(version.html);
    const html = compiled(variables || {});

    return {
      success: true,
      message: 'ok',
      data: {
        code,
        version: version.version,
        html,
      },
    };
  }

  async get_version(code: string, versionNumber: number) {
    const v = await this.versionRepo
      .createQueryBuilder('v')
      .leftJoinAndSelect('v.template', 't')
      .where('t.code = :code', { code })
      .andWhere('v.version = :version', { version: versionNumber })
      .getOne();

    if (!v) throw new NotFoundException('version_not_found');

    return {
      success: true,
      message: 'ok',
      data: {
        code: v.template.code,
        version: v.version,
        title: v.title,
        html: v.html,
        metadata: v.metadata,
      },
    };
  }
}
