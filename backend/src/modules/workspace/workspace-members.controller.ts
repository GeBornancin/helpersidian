import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
  ValidationPipe,
} from '@nestjs/common';
import { WorkspaceMembersService } from './workspace-members.service';
import { AddMemberDto, UpdateMemberRoleDto } from './dto/member.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('workspaces/:workspaceId/members')
@UseGuards(JwtAuthGuard)
export class WorkspaceMembersController {
  constructor(private readonly membersService: WorkspaceMembersService) {}

  @Get()
  getMembers(@Request() req, @Param('workspaceId') workspaceId: string) {
    return this.membersService.getMembers(workspaceId, req.user.userId);
  }

  @Post()
  addMember(
    @Request() req,
    @Param('workspaceId') workspaceId: string,
    @Body(ValidationPipe) addMemberDto: AddMemberDto,
  ) {
    return this.membersService.addMember(
      workspaceId,
      req.user.userId,
      addMemberDto.email,
      addMemberDto.role,
    );
  }

  @Patch(':memberId')
  updateRole(
    @Request() req,
    @Param('workspaceId') workspaceId: string,
    @Param('memberId') memberId: string,
    @Body(ValidationPipe) updateRoleDto: UpdateMemberRoleDto,
  ) {
    return this.membersService.updateMemberRole(
      workspaceId,
      memberId,
      req.user.userId,
      updateRoleDto.role,
    );
  }

  @Delete(':memberId')
  removeMember(
    @Request() req,
    @Param('workspaceId') workspaceId: string,
    @Param('memberId') memberId: string,
  ) {
    return this.membersService.removeMember(workspaceId, memberId, req.user.userId);
  }

  @Delete('leave/me')
  leaveWorkspace(
    @Request() req,
    @Param('workspaceId') workspaceId: string,
  ) {
    return this.membersService.leaveWorkspace(workspaceId, req.user.userId);
  }
}
