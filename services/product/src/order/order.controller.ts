import { Controller, Get, Post, Body, Patch, Param, Delete, ParseUUIDPipe } from '@nestjs/common';
import { OrderService } from './order.service.js';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { UpdateOrderDto } from './dto/update-order.dto.js';

@Controller('order')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post()
  create(@Body() createOrderDto: CreateOrderDto) {
    return this.orderService.create(createOrderDto, '05f3df24-cc60-4e82-a4a9-703fe83db85f');
  }

  @Get()
  findAll() {
    return this.orderService.findAll();
  }
  @Get(':id/status')
  checkStatus(@Param('id', ParseUUIDPipe) id: string){
    return this.orderService.checkPayment(id);
  }

  @Get(':id/offer')
  getInfo(@Param('id') id: string) {
    return this.orderService.getInfo(id, '05f3df24-cc60-4e82-a4a9-703fe83db85f');
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateOrderDto: UpdateOrderDto) {
    return this.orderService.update(+id, updateOrderDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.orderService.remove(+id);
  }
}
