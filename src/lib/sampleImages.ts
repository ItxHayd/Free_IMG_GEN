import sample1 from "../assets/samples/sample-1.jpg";
import sample2 from "../assets/samples/sample-2.jpg";
import sample3 from "../assets/samples/sample-3.jpg";
import sample4 from "../assets/samples/sample-4.jpg";
import sample5 from "../assets/samples/sample-5.jpg";
import sample6 from "../assets/samples/sample-6.jpg";

export type SampleImage = {
  src: string;
  width: number;
  height: number;
  alt: string;
};

/**
 * The six reference outputs that ship with the project. Captions state only what the files
 * actually are — dimensions measured from the files — because their subject matter is not
 * part of the product story.
 */
export const sampleImages: SampleImage[] = [
  { src: sample1, width: 493, height: 621, alt: "Sample output, 493 × 621" },
  { src: sample2, width: 592, height: 337, alt: "Sample output, 592 × 337" },
  { src: sample3, width: 414, height: 740, alt: "Sample output, 414 × 740" },
  { src: sample4, width: 554, height: 554, alt: "Sample output, 554 × 554" },
  { src: sample5, width: 738, height: 357, alt: "Sample output, 738 × 357" },
  { src: sample6, width: 708, height: 433, alt: "Sample output, 708 × 433" },
];
