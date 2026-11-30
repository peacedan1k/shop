import { Test, TestingModule } from '@nestjs/testing';
import { DistrictController } from './district.controller.js';
import { DistrictService } from './district.service.js';

describe('DistrictController', () => {
	let controller: DistrictController;

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			controllers: [DistrictController],
			providers: [DistrictService],
		}).compile();

		controller = module.get<DistrictController>(DistrictController);
	});

	it('should be defined', () => {
		expect(controller).toBeDefined();
	});
});
