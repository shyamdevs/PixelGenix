import { HeadingBlock, TextBlock, ButtonBlock, QuoteBlock, SpacerBlock, DividerBlock } from "./blocks/TextBlocks";
import { MediaBlock } from "./blocks/MediaBlocks";
import { CardsBlock, StatsBlock } from "./blocks/ListBlocks";
import { BadgeBlock, StepsBlock } from "./blocks/StepsBlocks";
import { CodeBlock } from "./blocks/CodeBlock";
import { FormBlock } from "./blocks/FormBlock";
import { modernizeColors } from "./legacyPalette";

const registry = { heading: HeadingBlock, text: TextBlock, button: ButtonBlock, quote: QuoteBlock, spacer: SpacerBlock, divider: DividerBlock, image: MediaBlock, video: MediaBlock, cards: CardsBlock, stats: StatsBlock, badge: BadgeBlock, steps: StepsBlock, code: CodeBlock, form: FormBlock };

export default function BlockView({ block, editing = false, pageContent = {} }) {
  const Component = registry[block.type];
  return Component ? <Component p={modernizeColors(block.props || {})} editing={editing} popupId={block.popupId} pageContent={pageContent} /> : null;
}
