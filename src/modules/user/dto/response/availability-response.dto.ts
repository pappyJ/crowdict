export class AvailabilityResponseDto {
  available: boolean;

  static from(available: boolean): AvailabilityResponseDto {
    const dto = new AvailabilityResponseDto();
    dto.available = available;
    return dto;
  }
}
