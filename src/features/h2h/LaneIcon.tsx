import Image, { StaticImageData } from "next/image";
import LaneTopLogo from "@/assets/images/lane-top.png";
import LaneJungleLogo from "@/assets/images/lane-jungle.png";
import LaneMidLogo from "@/assets/images/lane-mid.png";
import LaneSupportLogo from "@/assets/images/lane-support.png";
import LaneBottomLogo from "@/assets/images/lane-bottom.png";

const LANE_IMAGE_MAP: Record<string, StaticImageData> = {
  TOP: LaneTopLogo,
  JUG: LaneJungleLogo,
  MID: LaneMidLogo,
  ADC: LaneBottomLogo,
  SUP: LaneSupportLogo,
};

interface Props {
  position?: string | null;
  size?: number;
}

const LaneIcon = ({ position, size = 16 }: Props) => {
  const icon = position ? LANE_IMAGE_MAP[position] : null;
  if (!icon) {
    return <div style={{ width: size, height: size }} />;
  }
  return (
    <Image
      src={icon}
      alt={position || ""}
      width={size}
      height={size}
      className="object-contain shrink-0"
      style={{ width: size, height: size }}
    />
  );
};

export default LaneIcon;
