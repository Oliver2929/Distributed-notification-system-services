import {
  Controller,
  Post,
  Body,
  Get,
  Query,
  Param,
  ParseIntPipe,
} from '@nestjs/common';
import { TemplatesService } from './templates.service';
import { CreateTemplateDto } from './dto/create_template.dto';
import { CreateTemplateVersionDto } from './dto/create_template_version.dto';
import { ListTemplatesQuery } from './dto/list_templates.query';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('templates')
@Controller('templates')
export class TemplatesController {
  constructor(private readonly templatesService: TemplatesService) {}

  @Post('/')
  @ApiOperation({ summary: 'Create template and initial version' })
  async create_template(@Body() dto: CreateTemplateDto) {
    return this.templatesService.create_template(dto);
  }

  @Post('/versions')
  @ApiOperation({ summary: 'Create a new template version' })
  async create_version(@Body() dto: CreateTemplateVersionDto) {
    return this.templatesService.create_version(dto);
  }

  @Get('/')
  @ApiOperation({ summary: 'List templates (paginated)' })
  async list_templates(@Query() q: ListTemplatesQuery) {
    const page = q.page || 1;
    const limit = q.limit || 10;
    return this.templatesService.list_templates(page, limit, q.search);
  }

  @Get('/:code/latest')
  @ApiOperation({ summary: 'Get latest active template by code' })
  async get_latest(@Param('code') code: string) {
    return this.templatesService.get_template_latest(code);
  }

  @Get('/:code/versions/:version')
  @ApiOperation({ summary: 'Get specific version' })
  async get_version(
    @Param('code') code: string,
    @Param('version', ParseIntPipe) version: number,
  ) {
    return this.templatesService.get_version(code, version);
  }

  @Post('/:code/render')
  @ApiOperation({ summary: 'Render template with variables' })
  async render(
    @Param('code') code: string,
    @Body() body: { variables?: Record<string, any>; language?: string },
  ) {
    return this.templatesService.render_template(
      code,
      body?.variables || {},
      body?.language,
    );
  }
}
